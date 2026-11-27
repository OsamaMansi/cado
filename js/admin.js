// ==========================================
// أورا للهدايا الفاخرة - ملف إدارة التحكم الشاملة (admin.js)
// النسخة المحدثة: حماية الصفحة + رفع الصور + إدارة الطلبات ومقارنة الأرقام وتقرير موثوقية العملاء
// ==========================================

import { supabase } from './supabaseClient.js';

let adminProducts = [];
let shippingZones = [];
let adminUsers = [];
let adminOrders = [];
let customerProfiles = [];
let adminLang = 'ar';
let activeLookupFilter = '';
let selectedOrderForReport = null;

const adminTranslations = {
    ar: {
        admin_page_title: "لوحة التحكم الشاملة | أورا للهدايا الفاخرة",
        login_title: "🔒 تسجيل الدخول لصفحة الإدارة",
        login_desc: "أدخل اسم المستخدم وكلمة المرور للوصول إلى لوحة التحكم",
        ph_login_user: "اسم المستخدم (مثال: admin)",
        ph_login_pass: "كلمة المرور (مثال: admin123)",
        btn_login: "دخول إلى لوحة التحكم",
        login_error: "❌ بيانات الدخول غير صحيحة!",
        btn_go_store: "👁️ المعاينة والانتقال للمتجر الرئيسي",
        admin_header_title: "🛡️ لوحة الإدارة والتحكم الشاملة - أورا",
        btn_logout: "تسجيل الخروج 🚪",
        tab_products: "📦 إدارة المنتجات",
        tab_design: "🎨 تصميم وألوان الموقع والمعاينة",
        tab_customization: "⚙️ خيارات الجلود، الكفرات، الهدايا والعطور",
        tab_shipping: "🚚 أجور ومناطق التوصيل",
        tab_users: "👥 إدارة المستخدمين والصلاحيات",
        tab_orders: "📋 الطلبات وموثوقية العملاء",
        prod_form_title: "➕ إضافة / تعديل منتج",
        label_prod_title: "عنوان المنتج:",
        label_prod_desc: "وصف المنتج:",
        label_prod_img_file: "اختيار صورة المنتج من الجهاز (رفع تلقائي):",
        label_prod_img_url: "أو رابط الصورة المباشر (URL / مسار محلي):",
        label_sizes_prices: "إدارة الأحجام والأسعار (قبل / بعد الخصم):",
        btn_save_prod: "حفظ المنتج في القاعدة",
        btn_cancel: "إلغاء",
        prod_list_title: "📦 قائمة المنتجات المسجلة في المتجر",
        th_image: "الصورة",
        th_prod_name: "اسم المنتج",
        th_sizes_prices: "أسعار الحجوم (د.أ)",
        th_actions: "الإجراءات",
        design_title: "🎨 التحكم في تصميم وألوان وتنسيق الموقع",
        btn_save_design: "حفظ وتطبيق تصميم الموقع",
        live_preview_title: "👁️ صندوق المعاينة الحية المباشرة",
        live_preview_desc: "هذا الصندوق يعكس التغييرات التي تجريها في الألوان والصورة لحظياً قبل الحفظ:",
        custom_opts_title: "⚙️ التحكم بخيارات التخصيص والخصومات",
        btn_save_custom: "حفظ وتحديث الخيارات",
        quality_notes_title: "ℹ️ ملاحظات الجودة والضمان",
        shipping_add_title: "🚚 إضافة منطقة توصيل جديدة",
        btn_add_zone: "إضافة المنطقة",
        shipping_list_title: "📍 المناطق المسجلة وأسعار التوصيل",
        users_add_title: "👤 إضافة / تغيير كلمة مرور مستخدم",
        btn_save_user: "حفظ المستخدم / كلمة المرور",
        users_list_title: "👥 قائمة مستخدمي لوحة التحكم",
        orders_lookup_title: "🔍 فحص رقم العميل والواتساب وتقرير الموثوقية",
        label_search_customer: "بحث برقم الهاتف أو رقم الواتساب أو اسم العميل:",
        btn_inspect_customer: "فحص العميل",
        btn_show_all_orders: "عرض الكل",
        wa_compare_heading: "📱 مقارنة رقم الهاتف ورقم الواتساب المرسل منه:",
        wa_compare_placeholder: "اختر طلباً أو ابحث برقم العميل لمقارنة رقم الهاتف ورقم الواتساب ورمز التحقق.",
        trust_report_heading: "🛡️ التقرير المختصر لموثوقية وسجل العميل:",
        trust_report_placeholder: "سيظهر هنا ملخص موثوقية العميل، مجاميع طلبياته السابقة، مواقع التسليم، أسباب عدم الاستلام، والملاحظات.",
        order_followup_title: "✏️ متابعة حالة الطلبية وتقييم العميل",
        label_selected_order: "الطلبية المحددة للمتابعة:",
        label_actual_wa_sender: "رقم الواتساب الفعلي المرسل منه الطلبية (للمقارنة والتوثيق):",
        label_order_status: "حالة الطلبية:",
        label_failure_party: "طرف المسؤولية (لفصل أخطاء الشركة والتوصيل عن تلاعب العميل):",
        label_non_delivery_reason: "سبب عدم الاستلام أو الرفض (إن وجد):",
        label_order_rating: "تقييم العميل في هذه الطلبية (من 1 إلى 5):",
        label_trust_override: "تحديد حالة موثوقية العميل (تلقائي أو قرار إداري مباشر):",
        label_admin_order_notes: "ملاحظات الإدارة على الطلبية والعميل:",
        btn_save_followup: "💾 حفظ متابعة الطلبية وتحديث موثوقية العميل",
        orders_table_title: "📦 سجل الطلبات ومقارنة الأرقام وحالات الاستلام",
        th_order_info: "الطلب والرمز",
        th_customer_phones: "العميل والهاتف / الواتساب",
        th_items_custom: "المنتجات والتخصيص",
        th_amounts_address: "الفرعي / الإجمالي والعنوان",
        th_status_eval: "الحالة والتقييم والسبب"
    },
    en: {
        admin_page_title: "Full Admin Control Panel | AURA Luxury Gifting",
        login_title: "🔒 Admin Panel Login",
        login_desc: "Enter your username and password to access the control panel",
        ph_login_user: "Username (e.g. admin)",
        ph_login_pass: "Password (e.g. admin123)",
        btn_login: "Login to Control Panel",
        login_error: "❌ Invalid login credentials!",
        btn_go_store: "👁️ Preview & Go to Main Store",
        admin_header_title: "🛡️ Full Admin & Control Panel - AURA",
        btn_logout: "Logout 🚪",
        tab_products: "📦 Products",
        tab_design: "🎨 Design & Colors",
        tab_customization: "⚙️ Leather, Covers, Gifts & Perfumes",
        tab_shipping: "🚚 Shipping Zones",
        tab_users: "👥 Users & Roles",
        tab_orders: "📋 Orders & Customer Trust",
        prod_form_title: "➕ Add / Edit Product",
        label_prod_title: "Product Title:",
        label_prod_desc: "Product Description:",
        label_prod_img_file: "Select Product Image from Device (Auto Upload):",
        label_prod_img_url: "Or Direct Image URL / Local Path:",
        label_sizes_prices: "Sizes & Prices (Before / After Discount):",
        btn_save_prod: "Save Product to Database",
        btn_cancel: "Cancel",
        prod_list_title: "📦 Registered Store Products",
        th_image: "Image",
        th_prod_name: "Product Name",
        th_sizes_prices: "Size Prices (JOD)",
        th_actions: "Actions",
        design_title: "🎨 Site Design, Colors & Layout Control",
        btn_save_design: "Save & Apply Site Design",
        live_preview_title: "👁️ Live Preview Box",
        live_preview_desc: "This box reflects color and image changes in real time before saving:",
        custom_opts_title: "⚙️ Customization Options & Discounts Control",
        btn_save_custom: "Save & Update Options",
        quality_notes_title: "ℹ️ Quality & Guarantee Notes",
        shipping_add_title: "🚚 Add New Delivery Zone",
        btn_add_zone: "Add Zone",
        shipping_list_title: "📍 Registered Zones & Shipping Fees",
        users_add_title: "👤 Add / Change User Password",
        btn_save_user: "Save User / Password",
        users_list_title: "👥 Admin Control Panel Users",
        orders_lookup_title: "🔍 Customer Phone / WhatsApp Check & Trust Report",
        label_search_customer: "Search by phone, WhatsApp number, or customer name:",
        btn_inspect_customer: "Inspect Customer",
        btn_show_all_orders: "Show All",
        wa_compare_heading: "📱 Phone vs. WhatsApp Sender Comparison:",
        wa_compare_placeholder: "Select an order or search a customer to compare phone number, WhatsApp number, and verification code.",
        trust_report_heading: "🛡️ Customer Trust & History Summary Report:",
        trust_report_placeholder: "Customer trust status, historical order totals, delivery locations, non-delivery reasons, and notes will appear here.",
        order_followup_title: "✏️ Order Status Follow-up & Customer Rating",
        label_selected_order: "Selected Order for Follow-up:",
        label_actual_wa_sender: "Actual WhatsApp Number Sending Order (For Verification):",
        label_order_status: "Order Status:",
        label_failure_party: "Responsibility Party (Separate company/shipping faults from customer rejection):",
        label_non_delivery_reason: "Non-Delivery / Rejection Reason (If any):",
        label_order_rating: "Customer Rating for This Order (1 to 5):",
        label_trust_override: "Customer Trust Status (Auto or Manual Admin Decision):",
        label_admin_order_notes: "Admin Notes on Order & Customer:",
        btn_save_followup: "💾 Save Order Follow-up & Update Customer Trust",
        orders_table_title: "📦 Orders Log, Number Comparison & Delivery Status",
        th_order_info: "Order & Code",
        th_customer_phones: "Customer, Phone & WhatsApp",
        th_items_custom: "Items & Customization",
        th_amounts_address: "Subtotal / Total & Address",
        th_status_eval: "Status, Rating & Reason"
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    setupAdminLanguageToggle();
    checkAuthSession();

    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.addEventListener('submit', handleLoginFormSubmit);

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    if (sessionStorage.getItem('adminLoggedIn') === 'true') {
        await initAdminPanelData();
    }
});

function setupAdminLanguageToggle() {
    const langBtn = document.getElementById('admin-lang-btn');
    if (langBtn) {
        langBtn.addEventListener('click', () => {
            adminLang = adminLang === 'ar' ? 'en' : 'ar';
            langBtn.textContent = adminLang === 'ar' ? 'EN' : 'AR';
            applyAdminLanguage();
        });
    }
}

function applyAdminLanguage() {
    const htmlRoot = document.getElementById('html-root');
    if (htmlRoot) {
        htmlRoot.setAttribute('lang', adminLang);
        htmlRoot.setAttribute('dir', adminLang === 'ar' ? 'rtl' : 'ltr');
    }

    document.querySelectorAll('[data-lang]').forEach(el => {
        const key = el.getAttribute('data-lang');
        if (adminTranslations[adminLang][key]) {
            el.textContent = adminTranslations[adminLang][key];
        }
    });

    document.querySelectorAll('[data-lang-placeholder]').forEach(el => {
        const key = el.getAttribute('data-lang-placeholder');
        if (adminTranslations[adminLang][key]) {
            el.setAttribute('placeholder', adminTranslations[adminLang][key]);
        }
    });

    renderAdminOrdersTable(getFilteredOrders());
    if (selectedOrderForReport) {
        renderCustomerInspectionReport(
            normalizeAdminPhone(selectedOrderForReport.customer_phone),
            normalizeAdminPhone(selectedOrderForReport.whatsapp_phone),
            selectedOrderForReport
        );
    }
}

// توحيد صيغة الأرقام لمقارنة دقيقة ومنع التلاعب باختلاف طريقة الكتابة
function normalizeAdminPhone(rawPhone) {
    if (!rawPhone) return '';
    let digits = String(rawPhone).replace(/[^\d]/g, '');
    if (digits.startsWith('00')) {
        digits = digits.slice(2);
    }
    if (digits.startsWith('07') && digits.length === 10) {
        digits = '962' + digits.slice(1);
    }
    return digits;
}

// 1. دالة حماية الصفحة والتحقق من الجلسة
function checkAuthSession() {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
    const overlay = document.getElementById('login-overlay');
    const mainWrapper = document.getElementById('admin-main-wrapper');

    if (isLoggedIn) {
        if (overlay) overlay.classList.add('is-hidden');
        if (mainWrapper) mainWrapper.classList.remove('is-hidden');
    } else {
        if (overlay) overlay.classList.remove('is-hidden');
        if (mainWrapper) mainWrapper.classList.add('is-hidden');
    }
}

// دالة تسجيل الدخول والتحقق من اسم المستخدم وكلمة المرور (admin / admin123)
async function handleLoginFormSubmit(e) {
    e.preventDefault();
    const usernameInput = document.getElementById('login-username').value.trim();
    const passwordInput = document.getElementById('login-password').value.trim();
    const errorMsg = document.getElementById('login-error');

    try {
        const { data, error } = await supabase.from('admin_users').select('*').eq('username', usernameInput).eq('password_hash', passwordInput).maybeSingle();

        if (!error && data) {
            sessionStorage.setItem('adminLoggedIn', 'true');
            sessionStorage.setItem('adminUsername', data.username);
            if (errorMsg) errorMsg.classList.add('is-hidden');
            checkAuthSession();
            await initAdminPanelData();
            return;
        }
    } catch (err) {
        console.log('Database auth fallback check...');
    }

    if (usernameInput === 'admin' && passwordInput === 'admin123') {
        sessionStorage.setItem('adminLoggedIn', 'true');
        sessionStorage.setItem('adminUsername', 'admin');
        if (errorMsg) errorMsg.classList.add('is-hidden');
        checkAuthSession();
        await initAdminPanelData();
    } else {
        if (errorMsg) errorMsg.classList.remove('is-hidden');
    }
}

function handleLogout() {
    sessionStorage.removeItem('adminLoggedIn');
    sessionStorage.removeItem('adminUsername');
    location.reload();
}

async function initAdminPanelData() {
    await fetchAdminProducts();
    await fetchShippingZones();
    await fetchAdminUsers();
    await fetchSiteSettings();
    await fetchAdminOrdersAndProfiles();
    setupProductImageUploader();
    setupLivePreviewListeners();
    setupOrdersLookupAndFollowupListeners();

    const productForm = document.getElementById('product-form');
    if (productForm) productForm.addEventListener('submit', handleProductSubmit);

    const resetBtn = document.getElementById('reset-form-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            productForm.reset();
            document.getElementById('prod-id').value = '';
            document.getElementById('form-title').textContent = '➕ إضافة منتج جديد';
        });
    }

    const designForm = document.getElementById('design-settings-form');
    if (designForm) designForm.addEventListener('submit', handleDesignSettingsSubmit);

    const customForm = document.getElementById('customization-options-form');
    if (customForm) customForm.addEventListener('submit', handleCustomizationOptionsSubmit);

    const shippingForm = document.getElementById('shipping-zone-form');
    if (shippingForm) shippingForm.addEventListener('submit', handleShippingZoneSubmit);

    const userForm = document.getElementById('user-management-form');
    if (userForm) userForm.addEventListener('submit', handleUserSubmit);
}

// 2. دالة اختيار ورفع صورة المنتج مباشرة من جهاز الكمبيوتر / الهاتف
function setupProductImageUploader() {
    const fileInput = document.getElementById('prod-img-file');
    const urlInput = document.getElementById('prod-image');
    const statusDiv = document.getElementById('admin-upload-status');

    if (fileInput) {
        fileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            if (statusDiv) {
                statusDiv.classList.remove('is-hidden');
                statusDiv.textContent = '⏳ جاري رفع الصورة من جهازك إلى السيرفر...';
            }

            const fileName = `product_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

            try {
                const { data, error } = await supabase.storage.from('custom-drawings').upload(fileName, file);

                if (error) throw error;

                const { data: publicUrlData } = supabase.storage.from('custom-drawings').getPublicUrl(fileName);

                if (publicUrlData && publicUrlData.publicUrl) {
                    if (urlInput) urlInput.value = publicUrlData.publicUrl;
                    if (statusDiv) {
                        statusDiv.textContent = '✅ تم رفع الصورة بنجاح وتعيين رابطها في الحقل!';
                    }
                }
            } catch (err) {
                console.error('File upload error:', err);
                if (statusDiv) {
                    statusDiv.textContent = '❌ تعذر الرفع: ' + (err.message || 'خطأ في التخزين');
                }
            }
        });
    }
}

// 3. التنقل بين علامات التبويب الرئيسية
window.switchTab = (tabId) => {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    const targetTab = document.getElementById(tabId);
    if (targetTab) targetTab.classList.add('active');

    const clickedBtn = Array.from(document.querySelectorAll('.tab-btn')).find(b => b.getAttribute('onclick').includes(tabId));
    if (clickedBtn) clickedBtn.classList.add('active');
};

// 4. إدارة المنتجات (جلب، عرض، إضافة، تعديل، نسخ، حذف)
async function fetchAdminProducts() {
    try {
        const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        if (!error && data) {
            adminProducts = data.map(p => ({
                ...p,
                sizes: typeof p.sizes === 'string' ? JSON.parse(p.sizes) : p.sizes
            }));
            renderAdminTable();
        }
    } catch (err) {
        console.error('Error fetching products:', err);
    }
}

function renderAdminTable() {
    const tbody = document.getElementById('admin-products-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (adminProducts.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="empty-table-cell">لا توجد منتجات مسجلة حالياً.</td></tr>`;
        return;
    }

    adminProducts.forEach((prod) => {
        let sizesSummary = prod.sizes.map(s => `${s.name.split(' ')[0]}: ${s.price_after}د.أ`).join(' | ');
        
        tbody.innerHTML += `
            <tr>
                <td><img src="${prod.image_url}" alt="" class="admin-thumb-img"></td>
                <td><strong>${prod.title}</strong><br><small class="muted-note">${prod.description ? prod.description.substring(0, 35) + '...' : ''}</small></td>
                <td><small>${sizesSummary}</small></td>
                <td>
                    <button class="btn-action btn-edit" onclick="window.editProduct('${prod.id}')">تعديل</button>
                    <button class="btn-action btn-copy" onclick="window.duplicateProduct('${prod.id}')">نسخ</button>
                    <button class="btn-action btn-delete" onclick="window.deleteProduct('${prod.id}')">حذف</button>
                </td>
            </tr>
        `;
    });
}

async function handleProductSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('prod-id').value;
    const title = document.getElementById('prod-title').value;
    const description = document.getElementById('prod-desc').value;
    const imageUrl = document.getElementById('prod-image').value;

    const sizes = [
        {
            name: document.getElementById('sz-0-name').value,
            price_before: parseFloat(document.getElementById('sz-0-before').value) || 0,
            price_after: parseFloat(document.getElementById('sz-0-after').value) || 0
        },
        {
            name: document.getElementById('sz-1-name').value,
            price_before: parseFloat(document.getElementById('sz-1-before').value) || 0,
            price_after: parseFloat(document.getElementById('sz-1-after').value) || 0
        },
        {
            name: document.getElementById('sz-2-name').value,
            price_before: parseFloat(document.getElementById('sz-2-before').value) || 0,
            price_after: parseFloat(document.getElementById('sz-2-after').value) || 0
        }
    ];

    const productData = { title, description, sizes, image_url: imageUrl };

    if (id) {
        const { error } = await supabase.from('products').update(productData).eq('id', id);
        if (error) return alert('خطأ أثناء التحديث: ' + error.message);
        alert('✅ تم تحديث المنتج بنجاح!');
    } else {
        const { error } = await supabase.from('products').insert([productData]);
        if (error) return alert('خطأ أثناء الإضافة: ' + error.message);
        alert('✅ تم إضافة المنتج بنجاح!');
    }

    document.getElementById('product-form').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('form-title').textContent = '➕ إضافة منتج جديد';
    const statusDiv = document.getElementById('admin-upload-status');
    if (statusDiv) statusDiv.classList.add('is-hidden');
    await fetchAdminProducts();
}

window.editProduct = (id) => {
    const prod = adminProducts.find(p => p.id == id);
    if (!prod) return;

    document.getElementById('prod-id').value = prod.id;
    document.getElementById('prod-title').value = prod.title;
    document.getElementById('prod-desc').value = prod.description || '';
    document.getElementById('prod-image').value = prod.image_url;

    if (prod.sizes && prod.sizes.length >= 3) {
        document.getElementById('sz-0-before').value = prod.sizes[0].price_before;
        document.getElementById('sz-0-after').value = prod.sizes[0].price_after;
        document.getElementById('sz-1-before').value = prod.sizes[1].price_before;
        document.getElementById('sz-1-after').value = prod.sizes[1].price_after;
        document.getElementById('sz-2-before').value = prod.sizes[2].price_before;
        document.getElementById('sz-2-after').value = prod.sizes[2].price_after;
    }

    document.getElementById('form-title').textContent = '✏️ تعديل المنتج';
    window.switchTab('tab-products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.duplicateProduct = async (id) => {
    const prod = adminProducts.find(p => p.id == id);
    if (!prod) return;

    const duplicatedData = {
        title: prod.title + ' (نسخة)',
        description: prod.description,
        sizes: prod.sizes,
        image_url: prod.image_url
    };

    const { error } = await supabase.from('products').insert([duplicatedData]);
    if (error) return alert('خطأ أثناء النسخ: ' + error.message);
    alert('📋 تم نسخ المنتج بنجاح!');
    await fetchAdminProducts();
};

window.deleteProduct = async (id) => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذا المنتج نهائياً؟')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) return alert('خطأ أثناء الحذف: ' + error.message);
    alert('🗑️ تم حذف المنتج بنجاح!');
    await fetchAdminProducts();
};

// 5. التحكم في ألوان وتصميم الموقع وحفظ الإعدادات في Supabase
async function fetchSiteSettings() {
    try {
        const { data, error } = await supabase.from('site_settings').select('*');
        if (!error && data) {
            data.forEach(item => {
                const el = document.getElementById(item.setting_key);
                if (el) el.value = item.setting_value;
            });
            updateLivePreview();
        }
    } catch (e) {
        console.error('Settings fetch error:', e);
    }
}

async function handleDesignSettingsSubmit(e) {
    e.preventDefault();
    const settings = [
        { setting_key: 'theme-border-color', setting_value: document.getElementById('theme-border-color').value },
        { setting_key: 'theme-bg-color', setting_value: document.getElementById('theme-bg-color').value },
        { setting_key: 'theme-frame-color', setting_value: document.getElementById('theme-frame-color').value },
        { setting_key: 'theme-text-color', setting_value: document.getElementById('theme-text-color').value },
        { setting_key: 'theme-font-family', setting_value: document.getElementById('theme-font-family').value },
        { setting_key: 'theme-font-size', setting_value: document.getElementById('theme-font-size').value },
        { setting_key: 'theme-bg-image', setting_value: document.getElementById('theme-bg-image').value },
        { setting_key: 'site-name-input', setting_value: document.getElementById('site-name-input').value },
        { setting_key: 'logo-day-input', setting_value: document.getElementById('logo-day-input').value },
        { setting_key: 'logo-night-input', setting_value: document.getElementById('logo-night-input').value },
        { setting_key: 'hero-img-input', setting_value: document.getElementById('hero-img-input').value },
        { setting_key: 'hero-text-input', setting_value: document.getElementById('hero-text-input').value },
        { setting_key: 'products-count-limit', setting_value: document.getElementById('products-count-limit').value }
    ];

    for (const setting of settings) {
        await supabase.from('site_settings').upsert(setting, { onConflict: 'setting_key' });
    }
    alert('🎨 تم حفظ إعدادات التصميم والألوان بنجاح!');
}

function setupLivePreviewListeners() {
    const inputs = ['theme-border-color', 'theme-bg-color', 'theme-frame-color', 'theme-text-color', 'site-name-input', 'logo-day-input', 'hero-img-input', 'hero-text-input'];
    inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', updateLivePreview);
    });
}

function updateLivePreview() {
    const previewBox = document.getElementById('live-preview-box');
    if (!previewBox) return;

    const borderColor = document.getElementById('theme-border-color').value;
    const bgColor = document.getElementById('theme-bg-color').value;
    const frameColor = document.getElementById('theme-frame-color').value;
    const textColor = document.getElementById('theme-text-color').value;
    const siteTitle = document.getElementById('site-name-input').value;
    const logoUrl = document.getElementById('logo-day-input').value;
    const heroImgUrl = document.getElementById('hero-img-input').value;
    const heroText = document.getElementById('hero-text-input').value;

    previewBox.style.borderColor = borderColor;
    previewBox.style.backgroundColor = bgColor;
    previewBox.style.color = textColor;

    const prevTitle = document.getElementById('prev-site-title');
    if (prevTitle) prevTitle.textContent = siteTitle || 'أورا للهدايا الفاخرة';

    const prevLogo = document.getElementById('prev-logo-img');
    if (prevLogo && logoUrl) prevLogo.src = logoUrl;

    const prevHeroImg = document.getElementById('prev-hero-img');
    if (prevHeroImg) {
        if (heroImgUrl) prevHeroImg.src = heroImgUrl;
        prevHeroImg.style.borderColor = frameColor;
    }

    const prevHeroHeading = document.getElementById('prev-hero-heading');
    if (prevHeroHeading) prevHeroHeading.textContent = heroText;
}

// 6. حفظ وتعديل خيارات التخصيص والمنتجات
async function handleCustomizationOptionsSubmit(e) {
    e.preventDefault();
    const leather = document.getElementById('opt-leather-colors').value;
    const covers = document.getElementById('opt-cover-types').value;
    const gifts = document.getElementById('opt-extra-gifts').value;
    const perfumes = document.getElementById('opt-perfumes').value;

    await supabase.from('site_settings').upsert({ setting_key: 'opt-leather-colors', setting_value: leather }, { onConflict: 'setting_key' });
    await supabase.from('site_settings').upsert({ setting_key: 'opt-cover-types', setting_value: covers }, { onConflict: 'setting_key' });
    await supabase.from('site_settings').upsert({ setting_key: 'opt-extra-gifts', setting_value: gifts }, { onConflict: 'setting_key' });
    await supabase.from('site_settings').upsert({ setting_key: 'opt-perfumes', setting_value: perfumes }, { onConflict: 'setting_key' });

    alert('⚙️ تم حفظ خيارات التخصيص والعطور بنجاح!');
}

// 7. إدارة أجور ومناطق التوصيل
async function fetchShippingZones() {
    try {
        const { data, error } = await supabase.from('shipping_zones').select('*');
        if (!error && data) {
            shippingZones = data;
            renderShippingZonesTable();
        }
    } catch (e) {
        console.error('Shipping fetch error:', e);
    }
}

function renderShippingZonesTable() {
    const tbody = document.getElementById('shipping-zones-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    shippingZones.forEach(zone => {
        tbody.innerHTML += `
            <tr>
                <td>${zone.zone_name}</td>
                <td>${Number(zone.shipping_price).toFixed(2)} د.أ</td>
                <td><button class="btn-action btn-delete" onclick="window.deleteShippingZone('${zone.id}')">حذف</button></td>
            </tr>
        `;
    });
}

async function handleShippingZoneSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('zone-name').value;
    const price = parseFloat(document.getElementById('zone-price').value) || 0;

    const { error } = await supabase.from('shipping_zones').insert([{ zone_name: name, shipping_price: price }]);
    if (error) return alert('خطأ في إضافة المنطقة: ' + error.message);

    alert('🚚 تم إضافة منطقة التوصيل بنجاح!');
    document.getElementById('shipping-zone-form').reset();
    await fetchShippingZones();
}

window.deleteShippingZone = async (id) => {
    if (!confirm('حذف هذه المنطقة؟')) return;
    await supabase.from('shipping_zones').delete().eq('id', id);
    await fetchShippingZones();
};

// 8. إدارة المستخدمين والصلاحيات وتعديل كلمات المرور
async function fetchAdminUsers() {
    try {
        const { data, error } = await supabase.from('admin_users').select('*');
        if (!error && data) {
            adminUsers = data;
            renderAdminUsersTable();
        }
    } catch (e) {
        console.error('User fetch error:', e);
    }
}

function renderAdminUsersTable() {
    const tbody = document.getElementById('admin-users-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    adminUsers.forEach(u => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${u.username}</strong></td>
                <td>${u.role === 'admin' ? 'مدير كامل الصلاحيات' : 'مشرف'}</td>
                <td><small>${new Date(u.created_at).toLocaleDateString('ar-EG')}</small></td>
                <td><button class="btn-action btn-delete" onclick="window.deleteUser('${u.id}')">حذف</button></td>
            </tr>
        `;
    });
}

async function handleUserSubmit(e) {
    e.preventDefault();
    const username = document.getElementById('user-username').value;
    const password = document.getElementById('user-password').value;
    const role = document.getElementById('user-role').value;

    const { error } = await supabase.from('admin_users').upsert({ username, password_hash: password, role }, { onConflict: 'username' });
    if (error) return alert('خطأ في حفظ المستخدم: ' + error.message);

    alert('👤 تم حفظ المستخدم وتحديث كلمة المرور بنجاح!');
    document.getElementById('user-management-form').reset();
    await fetchAdminUsers();
}

window.deleteUser = async (id) => {
    if (!confirm('حذف هذا المستخدم؟')) return;
    await supabase.from('admin_users').delete().eq('id', id);
    await fetchAdminUsers();
};

// 9. جلب الطلبات وملفات العملاء وتهيئة البحث والمتابعة
async function fetchAdminOrdersAndProfiles() {
    try {
        const { data: ordersData, error: ordersErr } = await supabase
            .from('orders')
            .select('*, order_items(*)')
            .order('created_at', { ascending: false });

        if (!ordersErr && Array.isArray(ordersData)) {
            adminOrders = ordersData;
        }
    } catch (err) {
        console.error('Error fetching admin orders:', err);
    }

    try {
        const { data: profilesData, error: profErr } = await supabase
            .from('customer_profiles')
            .select('*');

        if (!profErr && Array.isArray(profilesData)) {
            customerProfiles = profilesData;
        }
    } catch (err) {
        console.error('Error fetching customer profiles:', err);
    }

    renderAdminOrdersTable(getFilteredOrders());
}

function setupOrdersLookupAndFollowupListeners() {
    const runLookupBtn = document.getElementById('btn-run-customer-lookup');
    const resetLookupBtn = document.getElementById('btn-reset-customer-lookup');
    const lookupInput = document.getElementById('customer-lookup-input');
    const followupForm = document.getElementById('order-followup-form');

    if (runLookupBtn) {
        runLookupBtn.addEventListener('click', () => {
            activeLookupFilter = lookupInput ? lookupInput.value.trim() : '';
            const filtered = getFilteredOrders();
            renderAdminOrdersTable(filtered);

            const normQuery = normalizeAdminPhone(activeLookupFilter);
            if (normQuery) {
                renderCustomerInspectionReport(normQuery, normQuery, filtered[0] || null);
            }
        });
    }

    if (resetLookupBtn) {
        resetLookupBtn.addEventListener('click', () => {
            activeLookupFilter = '';
            selectedOrderForReport = null;
            if (lookupInput) lookupInput.value = '';
            renderAdminOrdersTable(adminOrders);
        });
    }

    if (followupForm) {
        followupForm.addEventListener('submit', handleOrderFollowupSubmit);
    }
}

function getFilteredOrders() {
    if (!activeLookupFilter) return adminOrders;
    const qLower = activeLookupFilter.toLowerCase();
    const qNorm = normalizeAdminPhone(activeLookupFilter);

    return adminOrders.filter(ord => {
        const pNorm = ord.customer_phone_normalized || normalizeAdminPhone(ord.customer_phone);
        const wNorm = ord.whatsapp_phone_normalized || normalizeAdminPhone(ord.whatsapp_phone);
        const nameMatch = (ord.customer_name || '').toLowerCase().includes(qLower);
        const phoneMatch = qNorm && (pNorm.includes(qNorm) || wNorm.includes(qNorm));
        return nameMatch || phoneMatch;
    });
}

// 10. حساب بيانات سجل وموثوقية العميل دون خصم أخطاء التصنيع والتوصيل
function computeCustomerReportData(phoneNorm, waNorm) {
    const matchingOrders = adminOrders.filter(ord => {
        const pNorm = ord.customer_phone_normalized || normalizeAdminPhone(ord.customer_phone);
        const wNorm = ord.whatsapp_phone_normalized || normalizeAdminPhone(ord.whatsapp_phone);
        return (phoneNorm && pNorm === phoneNorm) || (waNorm && wNorm === waNorm);
    });

    const profile = customerProfiles.find(cp => cp.phone_normalized === phoneNorm) || null;

    let deliveredCount = 0;
    let customerRejectedCount = 0;
    let companyFailedCount = 0;
    let shippingFailedCount = 0;
    let totalItemsQty = 0;
    let subtotalSum = 0;
    let totalSum = 0;
    const locationsSet = new Set();
    const namesSet = new Set();
    const reasonsList = [];
    const notesList = [];

    matchingOrders.forEach(ord => {
        if (ord.customer_name) namesSet.add(ord.customer_name.trim());
        if (ord.delivery_address) locationsSet.add(ord.delivery_address.trim());
        subtotalSum += Number(ord.subtotal || 0);
        totalSum += Number(ord.total_amount || 0);

        const items = Array.isArray(ord.order_items) ? ord.order_items : [];
        totalItemsQty += items.length;

        const st = (ord.status || '').toLowerCase();
        const fp = (ord.failure_party || 'none').toLowerCase();

        if (st === 'delivered' || st === 'تم الاستلام') {
            deliveredCount++;
        } else if (fp === 'customer' || st === 'rejected_customer' || st === 'مرفوضة') {
            customerRejectedCount++;
            if (ord.non_delivery_reason) reasonsList.push(ord.non_delivery_reason);
        } else if (fp === 'company' || st === 'failed_company') {
            companyFailedCount++;
        } else if (fp === 'shipping' || st === 'failed_delivery') {
            shippingFailedCount++;
        }

        if (ord.admin_notes) notesList.push(ord.admin_notes);
    });

    const evaluatedCount = deliveredCount + customerRejectedCount;
    let trustScore = 100;
    let statusKey = 'new';

    if (matchingOrders.length === 0) {
        trustScore = 0;
        statusKey = 'new';
    } else if (evaluatedCount === 0) {
        trustScore = 100;
        statusKey = 'trusted';
    } else {
        trustScore = Math.round((deliveredCount / evaluatedCount) * 100);
        if (trustScore >= 80 && customerRejectedCount === 0) {
            statusKey = 'trusted';
        } else if (trustScore >= 50) {
            statusKey = 'watch';
        } else {
            statusKey = 'untrusted';
        }
    }

    const overrideMode = profile && profile.manual_trust_override ? profile.manual_trust_override : 'auto';
    if (overrideMode !== 'auto') {
        statusKey = overrideMode;
    }

    return {
        matchingOrders,
        profile,
        overrideMode,
        totalOrders: matchingOrders.length,
        totalItemsQty,
        deliveredCount,
        customerRejectedCount,
        companyFailedCount,
        shippingFailedCount,
        subtotalSum,
        totalSum,
        locations: Array.from(locationsSet),
        names: Array.from(namesSet),
        reasons: reasonsList,
        notes: notesList,
        trustScore,
        statusKey
    };
}

// 11. عرض مقارنة رقم الهاتف بالواتساب وتقرير موثوقية العميل
function renderCustomerInspectionReport(phoneNorm, waNorm, orderObj) {
    const compareDetailsEl = document.getElementById('wa-compare-details');
    const reportBodyEl = document.getElementById('customer-trust-report-body');
    if (!compareDetailsEl || !reportBodyEl) return;

    const pNorm = phoneNorm || normalizeAdminPhone(orderObj?.customer_phone);
    const wNorm = waNorm || normalizeAdminPhone(orderObj?.whatsapp_phone);
    const rawPhone = orderObj?.customer_phone || pNorm || '-';
    const rawWa = orderObj?.whatsapp_phone || wNorm || '-';
    const code = orderObj?.verification_code || '-';

    const isMatch = pNorm && wNorm && pNorm === wNorm;
    const matchText = adminLang === 'en'
        ? (isMatch ? `Phone (${rawPhone}) matches WhatsApp (${rawWa}) ✅ | Code: #${code}` : `Phone (${rawPhone}) differs from WhatsApp (${rawWa}) ⚠️ | Code: #${code}`)
        : (isMatch ? `رقم الهاتف (${rawPhone}) مطابق لرقم الواتساب (${rawWa}) ✅ | الرمز: #${code}` : `رقم الهاتف (${rawPhone}) مختلف عن رقم الواتساب (${rawWa}) ⚠️ | الرمز: #${code}`);

    compareDetailsEl.textContent = matchText;

    const data = computeCustomerReportData(pNorm, wNorm);

    let trustLabel = '';
    if (data.statusKey === 'new') {
        trustLabel = adminLang === 'en'
            ? '🆕 New Customer — Verify seriousness before engraving/production'
            : '🆕 عميل جديد — يجب التأكد من جدية العميل قبل بدء الحفر والتصنيع';
    } else if (data.statusKey === 'trusted') {
        trustLabel = adminLang === 'en'
            ? `✅ Trusted Customer (Success Rate: ${data.trustScore}%)`
            : `✅ عميل موثوق (نسبة النجاح: ${data.trustScore}%)`;
    } else if (data.statusKey === 'watch') {
        trustLabel = adminLang === 'en'
            ? `⚠️ Under Watch (Success Rate: ${data.trustScore}%)`
            : `⚠️ تحت المراقبة (نسبة النجاح: ${data.trustScore}%)`;
    } else {
        trustLabel = adminLang === 'en'
            ? `❌ Untrusted Customer (Success Rate: ${data.trustScore}%)`
            : `❌ عميل غير موثوق (نسبة النجاح: ${data.trustScore}%)`;
    }

    const locsStr = data.locations.length ? data.locations.join(' | ') : '-';
    const reasonsStr = data.reasons.length ? data.reasons.join(' | ') : (adminLang === 'en' ? 'None' : 'لا يوجد');
    const notesStr = data.notes.length ? data.notes.join(' | ') : (adminLang === 'en' ? 'None' : 'لا يوجد');

    if (adminLang === 'en') {
        reportBodyEl.innerHTML = `
            <p><strong>Trust Status:</strong> ${trustLabel}</p>
            <p><strong>Orders & Qty:</strong> ${data.totalOrders} orders (${data.totalItemsQty} items) | Delivered: ${data.deliveredCount} | Customer Rejected: ${data.customerRejectedCount} | Company/Shipping Faults Excluded: ${data.companyFailedCount + data.shippingFailedCount}</p>
            <p><strong>Historical Totals:</strong> Subtotal ${data.subtotalSum.toFixed(2)} JOD | Total ${data.totalSum.toFixed(2)} JOD</p>
            <p><strong>Delivery Locations:</strong> ${locsStr}</p>
            <p><strong>Non-Delivery Reasons:</strong> ${reasonsStr}</p>
            <p><strong>Evaluation & Notes:</strong> ${notesStr}</p>
        `;
    } else {
        reportBodyEl.innerHTML = `
            <p><strong>حالة الموثوقية:</strong> ${trustLabel}</p>
            <p><strong>الطلبيات والكميات:</strong> ${data.totalOrders} طلبية (${data.totalItemsQty} قطعة) | مستلمة: ${data.deliveredCount} | مرفوضة من العميل: ${data.customerRejectedCount} | أخطاء شركة/توصيل مستثناة: ${data.companyFailedCount + data.shippingFailedCount}</p>
            <p><strong>مجاميع الطلبيات السابقة:</strong> الفرعي ${data.subtotalSum.toFixed(2)} د.أ | الإجمالي ${data.totalSum.toFixed(2)} د.أ</p>
            <p><strong>مواقع التسليم السابقة:</strong> ${locsStr}</p>
            <p><strong>أسباب عدم الاستلام:</strong> ${reasonsStr}</p>
            <p><strong>التقييم والملاحظات:</strong> ${notesStr}</p>
        `;
    }
}

// 12. عرض جدول الطلبات في شاشة الإدارة
function renderAdminOrdersTable(ordersList) {
    const tbody = document.getElementById('admin-orders-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (!ordersList || ordersList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="empty-table-cell">لا توجد طلبات مطابقة حالياً.</td></tr>`;
        return;
    }

    ordersList.forEach(ord => {
        const pNorm = ord.customer_phone_normalized || normalizeAdminPhone(ord.customer_phone);
        const wNorm = ord.whatsapp_phone_normalized || normalizeAdminPhone(ord.whatsapp_phone);
        const isMatch = pNorm && wNorm && pNorm === wNorm;
        const matchBadge = isMatch ? '✅' : '⚠️';

        const trustData = computeCustomerReportData(pNorm, wNorm);
        const trustTag = trustData.statusKey === 'trusted' ? '✅ موثوق'
            : trustData.statusKey === 'new' ? '🆕 جديد'
            : trustData.statusKey === 'watch' ? '⚠️ مراقبة'
            : '❌ غير موثوق';

        const itemsArr = Array.isArray(ord.order_items) ? ord.order_items : [];
        const itemsSummary = itemsArr.length
            ? itemsArr.map(it => `${it.selected_size} (${it.leather_color || '-'} / ${it.cover_type || '-'} / ${it.perfume_type || '-'})`).join('، ')
            : '-';

        tbody.innerHTML += `
            <tr>
                <td>
                    <strong>#${String(ord.id).substring(0, 8)}</strong><br>
                    <small class="muted-note">${ord.verification_code || '-'}</small><br>
                    <small class="muted-note">${ord.created_at ? new Date(ord.created_at).toLocaleDateString('ar-EG') : ''}</small>
                </td>
                <td>
                    <strong>${ord.customer_name || '-'}</strong> <small>${trustTag}</small><br>
                    <small>هاتف: ${ord.customer_phone || '-'}</small><br>
                    <small>واتساب: ${ord.whatsapp_phone || '-'} ${matchBadge}</small>
                </td>
                <td><small>${itemsSummary}</small></td>
                <td>
                    <small>فرعي: ${Number(ord.subtotal || 0).toFixed(2)} د.أ</small><br>
                    <strong>إجمالي: ${Number(ord.total_amount || 0).toFixed(2)} د.أ</strong><br>
                    <small class="muted-note">${ord.delivery_address || '-'}</small>
                </td>
                <td>
                    <strong>${ord.status || 'قيد المعالجة'}</strong><br>
                    <small>تقييم: ${ord.order_rating || 5}/5 | جهة: ${ord.failure_party || 'none'}</small><br>
                    <small class="muted-note">${ord.non_delivery_reason || ord.admin_notes || '-'}</small>
                </td>
                <td>
                    <button type="button" class="btn-action btn-edit" onclick="window.selectOrderForFollowup('${ord.id}')">متابعة وتقرير</button>
                </td>
            </tr>
        `;
    });
}

// 13. تحديد طلبية للمتابعة وتحديث التقرير
window.selectOrderForFollowup = (orderId) => {
    const ord = adminOrders.find(o => o.id == orderId);
    if (!ord) return;

    selectedOrderForReport = ord;
    const pNorm = ord.customer_phone_normalized || normalizeAdminPhone(ord.customer_phone);
    const wNorm = ord.whatsapp_phone_normalized || normalizeAdminPhone(ord.whatsapp_phone);

    document.getElementById('followup-order-id').value = ord.id;
    document.getElementById('followup-phone-norm').value = pNorm;
    document.getElementById('followup-order-summary').value = `#${String(ord.id).substring(0, 8)} - ${ord.customer_name || ''} (${ord.verification_code || '-'})`;
    document.getElementById('followup-actual-whatsapp').value = ord.whatsapp_phone || '';
    document.getElementById('followup-order-status').value = ord.status || 'قيد المعالجة';
    document.getElementById('followup-failure-party').value = ord.failure_party || 'none';
    document.getElementById('followup-non-delivery-reason').value = ord.non_delivery_reason || '';
    document.getElementById('followup-order-rating').value = ord.order_rating || 5;
    document.getElementById('followup-admin-notes').value = ord.admin_notes || '';

    const prof = customerProfiles.find(cp => cp.phone_normalized === pNorm);
    document.getElementById('followup-trust-override').value = prof?.manual_trust_override || 'auto';

    renderCustomerInspectionReport(pNorm, wNorm, ord);
};

// 14. حفظ متابعة الطلبية وتحديث سجل موثوقية العميل
async function handleOrderFollowupSubmit(e) {
    e.preventDefault();
    const orderId = document.getElementById('followup-order-id').value;
    if (!orderId) return alert('يرجى اختيار طلبية أولاً من الجدول.');

    const actualWaRaw = document.getElementById('followup-actual-whatsapp').value.trim();
    const actualWaNorm = normalizeAdminPhone(actualWaRaw);
    const phoneNorm = document.getElementById('followup-phone-norm').value.trim();
    const statusVal = document.getElementById('followup-order-status').value;
    const failurePartyVal = document.getElementById('followup-failure-party').value;
    const reasonVal = document.getElementById('followup-non-delivery-reason').value.trim();
    const ratingVal = parseInt(document.getElementById('followup-order-rating').value, 10) || 5;
    const overrideVal = document.getElementById('followup-trust-override').value;
    const notesVal = document.getElementById('followup-admin-notes').value.trim();

    const matchStatus = (phoneNorm && actualWaNorm && phoneNorm === actualWaNorm) ? 'matched' : 'mismatched';

    const { error: orderErr } = await supabase
        .from('orders')
        .update({
            whatsapp_phone: actualWaRaw || null,
            whatsapp_phone_normalized: actualWaNorm || null,
            phone_match_status: matchStatus,
            status: statusVal,
            failure_party: failurePartyVal,
            non_delivery_reason: reasonVal || null,
            order_rating: ratingVal,
            admin_notes: notesVal || null
        })
        .eq('id', orderId);

    if (orderErr) return alert('خطأ في تحديث الطلبية: ' + orderErr.message);

    // تحديث المصفوفة محلياً ثم إعادة حساب ملف العميل
    const targetIdx = adminOrders.findIndex(o => o.id == orderId);
    if (targetIdx !== -1) {
        adminOrders[targetIdx] = {
            ...adminOrders[targetIdx],
            whatsapp_phone: actualWaRaw,
            whatsapp_phone_normalized: actualWaNorm,
            phone_match_status: matchStatus,
            status: statusVal,
            failure_party: failurePartyVal,
            non_delivery_reason: reasonVal,
            order_rating: ratingVal,
            admin_notes: notesVal
        };
    }

    if (phoneNorm) {
        const computed = computeCustomerReportData(phoneNorm, actualWaNorm);
        let finalStatus = computed.statusKey;
        if (overrideVal !== 'auto') finalStatus = overrideVal;

        await supabase.from('customer_profiles').upsert({
            phone_normalized: phoneNorm,
            known_names: computed.names,
            delivery_locations: computed.locations,
            total_orders: computed.totalOrders,
            successful_orders: computed.deliveredCount,
            customer_rejected_orders: computed.customerRejectedCount,
            company_failed_orders: computed.companyFailedCount,
            shipping_failed_orders: computed.shippingFailedCount,
            total_subtotal: Number(computed.subtotalSum.toFixed(2)),
            total_spent: Number(computed.totalSum.toFixed(2)),
            trust_score: computed.trustScore,
            trust_status: finalStatus,
            manual_trust_override: overrideVal,
            general_notes: notesVal || computed.notes.join(' | '),
            updated_at: new Date().toISOString()
        }, { onConflict: 'phone_normalized' });
    }

    alert('✅ تم حفظ متابعة الطلبية وتحديث سجل موثوقية العميل بنجاح!');
    await fetchAdminOrdersAndProfiles();
    const updatedOrder = adminOrders.find(o => o.id == orderId) || null;
    selectedOrderForReport = updatedOrder;
    renderCustomerInspectionReport(phoneNorm, actualWaNorm, updatedOrder);
}