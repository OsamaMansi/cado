// ==========================================
// أورا للهدايا الفاخرة - ملف التحكم الرئيسي (app.js)
// النسخة المحدثة: التحقق من رقم الواتساب + سجل وتقرير موثوقية العميل + إنشاء السجل الفوري
// ==========================================

import { supabase } from './supabaseClient.js';

let cart = [];
let fetchedProducts = [];
let currentUploadedImageUrl = '';
let currentLang = 'ar';
let currentVerificationCode = '';

const translations = {
    ar: {
        site_title: "أورا للهدايا الفاخرة | AURA",
        nav_home: "الرئيسية",
        nav_products: "البكجات الفاخرة",
        nav_checkout: "صمّم صندوقك",
        nav_contact: "اتصل بنا",
        nav_admin: "⚙️ لوحة الإدارة",
        visitors_label: "👁️ عدد الزيارات الفعلية:",
        hero_heading: "فن العطاء بلمسة من الفخامة والذوق الرفيع",
        hero_desc: "نصنع لك بكجات وصناديق هدايا فائقة الرقي، مع حفر ورسم مخصص على الزجاج، الأكريليك والرخام لتبقى ذكرياتكم خالدة.",
        btn_design_now: "صمّم هديتك الآن",
        btn_explore: "اكتشف المجموعة",
        section_products_title: "صناديق وبكجات الهدايا المخصصة",
        checkout_main_title: "شاشة إضافة وتخصيص الطلبية",
        custom_title: "1. تخصيص وتفاصيل المنتج",
        label_select_product: "اختر المنتج المراد تخصيصه:",
        label_select_size: "تأكيد الحجم المطلوب:",
        label_leather_color: "لون الجلد المغلف لصندوق الهدية:",
        label_cover_type: "نوع الكفر النهائي للحفر:",
        label_extra_gifts: "نوع الهدية الداخلية الإضافية (+5 دنانير عن كل هدية):",
        gift_wallet: "محفظة جلد + مسبحة",
        gift_watch_men: "ساعة رجالي (ضد الماء)",
        gift_watch_women: "ساعة ستاتي (ضد الماء)",
        label_perfume: "نوع العطر المرفق (عطور سويسرية فاخرة مكفولة):",
        label_engraving: "العبارة أو الاسم المطلوب طباعته على الصندوق:",
        ph_engraving: "مثال: لملكة قلبي - ياسمين",
        label_inner_text: "إضافة عبارة للهدية الداخلية (إن أردت):",
        ph_inner_text: "مثال: كل عام وأنت بخير",
        label_upload_image: "إضافة صورة للرسم على الزجاج/الأكريليك:",
        label_preview_img: "معاينة الصورة المرفقة:",
        btn_add_to_cart: "+ إضافة هذا الطلب إلى السلة",
        summary_title: "2. ملخص الطلبيات النشطة",
        empty_cart_msg: "لم يتم إضافة أية طلبات بعد.",
        shipping_label: "إضافة أجور التوصيل لكامل البكج (واصل للعميل)",
        label_shipping_city: "اختر المحافظة/المنطقة للتوصيل:",
        subtotal_text: "مجموع المنتجات:",
        shipping_text: "أجور الشحن السريع:",
        total_text: "المجموع الكلي:",
        currency: "د.أ",
        customer_info_title: "بيانات الاستلام والتحقق",
        ph_name: "الاسم الكامل",
        ph_phone: "رقم الهاتف الأساسي (مثال: 00962778060651)",
        same_phone_wa: "رقم الواتساب المرسل منه هو نفس رقم الهاتف",
        ph_whatsapp: "رقم الواتساب الذي سيتم الإرسال منه (مثال: 00962778060651)",
        verification_code_label: "رمز التحقق ومطابقة الطلب:",
        ph_email: "البريد الإلكتروني",
        ph_address: "عنوان التسليم بالتفصيل",
        btn_confirm_order: "تأكيد وإرسال الطلب",
        contact_title: "📞 اتصل بنا واستفسر عن طلبيتك",
        contact_desc: "نحن في خدمتك دائماً لتلبية كافة طلبات الهدايا والبكجات الفاخرة وتخصيص الحفر.",
        phone_label: "📱 رقم الهاتف:",
        whatsapp_label: "💬 المراسلة عبر الواتساب:",
        footer_copyright: "جميع الحقوق محفوظة © OSAMA JO - 00962778060651 للطلب والاستفسار",
        details_btn: "التفاصيل ∨",
        hide_details: "إخفاء التفاصيل ∧",
        add_btn_text: "إضافة"
    },
    en: {
        site_title: "AURA | Luxury Gifting",
        nav_home: "Home",
        nav_products: "Curated Boxes",
        nav_checkout: "Build a Box",
        nav_contact: "Contact Us",
        nav_admin: "⚙️ Admin Panel",
        visitors_label: "👁️ Actual Visits:",
        hero_heading: "The Art of Thoughtful Giving with Exquisite Luxury",
        hero_desc: "Hand-curated, premium gift collections wrapped in elegance and crafted with custom glass, acrylic and marble engraving.",
        btn_design_now: "Design Your Gift",
        btn_explore: "Discover Collection",
        section_products_title: "Curated Luxury Gift Boxes",
        checkout_main_title: "Order Customization & Checkout",
        custom_title: "1. Product Customization & Details",
        label_select_product: "Select Product to Customise:",
        label_select_size: "Confirm Required Size:",
        label_leather_color: "Gift Box Leather Wrap Color:",
        label_cover_type: "Final Engraving Cover Type:",
        label_extra_gifts: "Extra Inner Gift (+5 JOD per item):",
        gift_wallet: "Leather Wallet + Misbaha",
        gift_watch_men: "Men's Watch (Waterproof)",
        gift_watch_women: "Women's Watch (Waterproof)",
        label_perfume: "Included Perfume (Guaranteed Swiss Luxury):",
        label_engraving: "Engraving Text or Name on Box:",
        ph_engraving: "Example: To My Queen - Yasmin",
        label_inner_text: "Inner Gift Message (Optional):",
        ph_inner_text: "Example: Happy Birthday",
        label_upload_image: "Upload Image for Glass/Acrylic Drawing:",
        label_preview_img: "Uploaded Image Preview:",
        btn_add_to_cart: "+ Add This Item to Cart",
        summary_title: "2. Active Orders Summary",
        empty_cart_msg: "No items added to cart yet.",
        shipping_label: "Add shipping fee for the complete package (Door Delivery)",
        label_shipping_city: "Select Governorate / Delivery Zone:",
        subtotal_text: "Subtotal:",
        shipping_text: "Express Shipping:",
        total_text: "Total Amount:",
        currency: "JOD",
        customer_info_title: "Delivery & Verification Details",
        ph_name: "Full Name",
        ph_phone: "Primary Phone Number (e.g. 00962778060651)",
        same_phone_wa: "WhatsApp sender number is the same as primary phone",
        ph_whatsapp: "WhatsApp Number Sending Order (e.g. 00962778060651)",
        verification_code_label: "Order Verification Code:",
        ph_email: "Email Address",
        ph_address: "Detailed Delivery Address",
        btn_confirm_order: "Confirm & Send Order",
        contact_title: "📞 Contact Us & Inquire About Your Order",
        contact_desc: "We are always here to serve you with luxury gift boxes, packages, and custom engraving.",
        phone_label: "📱 Phone:",
        whatsapp_label: "💬 WhatsApp:",
        footer_copyright: "All Rights Reserved © OSAMA JO - 00962778060651 For Orders & Inquiries",
        details_btn: "Details ∨",
        hide_details: "Hide Details ∧",
        add_btn_text: "Add"
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    currentVerificationCode = generateVerificationCode();
    updateVerificationBadgeUI();
    setupPhoneAndWhatsAppSync();

    await loadProducts();
    setupThemeAndLanguageToggles();
    setupImageUploaderPreview();
    setupVisitorCounter();
    setupShippingListeners();
});

// توليد رمز تحقق للطلب لربطه ومطابقة رقم الواتساب المرسل منه
function generateVerificationCode() {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `AURA-${randomNum}`;
}

function updateVerificationBadgeUI() {
    const badge = document.getElementById('order-verification-badge');
    if (badge) badge.textContent = currentVerificationCode;
}

// توحيد صيغة الأرقام لمقارنة دقيقة ومنع التلاعب باختلاف طريقة الكتابة
function normalizePhone(rawPhone) {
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

// مزامنة رقم الواتساب مع رقم الهاتف عند تفعيل خيار التطابق
function setupPhoneAndWhatsAppSync() {
    const phoneInput = document.getElementById('cust-phone');
    const waInput = document.getElementById('cust-whatsapp');
    const sameChk = document.getElementById('same-phone-wa-chk');

    if (sameChk && phoneInput && waInput) {
        waInput.readOnly = sameChk.checked;
        if (sameChk.checked) waInput.value = phoneInput.value;

        sameChk.addEventListener('change', () => {
            waInput.readOnly = sameChk.checked;
            if (sameChk.checked) {
                waInput.value = phoneInput.value;
            }
        });

        phoneInput.addEventListener('input', () => {
            if (sameChk.checked) {
                waInput.value = phoneInput.value;
            }
        });
    }
}

// 1. إدارة عداد الزيارات الفعلي ابتداءً من 51433
async function setupVisitorCounter() {
    try {
        let { data, error } = await supabase.from('site_settings').select('setting_value').eq('setting_key', 'visitor_count').single();
        let count = 51433;
        if (!error && data) {
            count = parseInt(data.setting_value) + 1;
            await supabase.from('site_settings').update({ setting_value: count.toString() }).eq('setting_key', 'visitor_count');
        } else {
            await supabase.from('site_settings').insert([{ setting_key: 'visitor_count', setting_value: '51433' }]);
        }
        
        const counterEl = document.getElementById('counter-num');
        if (counterEl) counterEl.textContent = count;
    } catch (e) {
        console.error('Visitor counter error:', e);
    }
}

// 2. جلب وتعبئة المنتجات من Supabase
async function loadProducts() {
    try {
        const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        fetchedProducts = data ? data.map(p => ({ ...p, sizes: typeof p.sizes === 'string' ? JSON.parse(p.sizes) : p.sizes })) : [];
    } catch (err) {
        console.error('Error fetching products:', err);
        fetchedProducts = [];
    }
    renderProductsGrid();
    populateSelectDropdown();
}

function renderProductsGrid() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    grid.innerHTML = '';

    if (fetchedProducts.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: var(--text-muted);">لا توجد منتجات مسجلة.</p>`;
        return;
    }

    fetchedProducts.forEach((prod) => {
        const defaultSize = prod.sizes && prod.sizes[0] ? prod.sizes[0] : { price_before: 0, price_after: 0 };
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-img-wrapper">
                <img src="${prod.image_url}" alt="${prod.title}">
                <button class="btn-add-top" onclick="window.selectProductForCustomization('${prod.id}')">+ ${translations[currentLang].add_btn_text}</button>
            </div>
            <div class="product-info">
                <h3>${prod.title}</h3>
                <span class="details-toggle" onclick="window.toggleDetails('${prod.id}')">${translations[currentLang].details_btn}</span>
                <div id="details-${prod.id}" class="details-drawer">
                    <p>${prod.description || ''}</p>
                    <small>الأحجام المتاحة: ${prod.sizes.map(s => s.name).join(', ')}</small>
                </div>
                <div class="price-box">
                    <span class="price-before">${Number(defaultSize.price_before).toFixed(2)} ${translations[currentLang].currency}</span>
                    <span class="price-after">${Number(defaultSize.price_after).toFixed(2)} ${translations[currentLang].currency}</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function populateSelectDropdown() {
    const select = document.getElementById('custom-product-select');
    if (!select) return;
    select.innerHTML = `<option value="">-- اختر المنتج --</option>`;
    fetchedProducts.forEach(prod => {
        const option = document.createElement('option');
        option.value = prod.id;
        option.textContent = prod.title;
        select.appendChild(option);
    });
}

window.toggleDetails = (id) => {
    const drawer = document.getElementById(`details-${id}`);
    if (drawer) drawer.style.display = drawer.style.display === 'block' ? 'none' : 'block';
};

window.selectProductForCustomization = (productId) => {
    const select = document.getElementById('custom-product-select');
    if (select) {
        select.value = productId;
        select.dispatchEvent(new Event('change'));
        document.getElementById('checkout').scrollIntoView({ behavior: 'smooth' });
    }
};

function setupImageUploaderPreview() {
    const fileInput = document.getElementById('custom-image-file');
    const previewContainer = document.getElementById('image-preview-container');
    const previewImg = document.getElementById('upload-preview-img');

    if (fileInput) {
        fileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    previewImg.src = ev.target.result;
                    previewContainer.style.display = 'block';
                };
                reader.readAsDataURL(file);

                const fileName = `${Date.now()}_${file.name}`;
                try {
                    const { error } = await supabase.storage.from('custom-drawings').upload(fileName, file);
                    if (!error) {
                        const { data: publicUrlData } = supabase.storage.from('custom-drawings').getPublicUrl(fileName);
                        currentUploadedImageUrl = publicUrlData.publicUrl;
                    }
                } catch (err) {
                    console.error('Storage error:', err);
                }
            }
        });
    }
}

// 3. اختيار المنتج وتحديث خيارات الأحجام
const productSelectEl = document.getElementById('custom-product-select');
if (productSelectEl) {
    productSelectEl.addEventListener('change', (e) => {
        const prod = fetchedProducts.find(p => p.id == e.target.value);
        const sizeContainer = document.getElementById('size-options');
        if (!sizeContainer) return;
        sizeContainer.innerHTML = '';

        if (prod && prod.sizes) {
            prod.sizes.forEach((sizeObj, index) => {
                sizeContainer.innerHTML += `
                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                        <input type="radio" name="selected-size" value="${sizeObj.name}" data-price="${sizeObj.price_after}" ${index === 0 ? 'checked' : ''} style="width: auto; margin:0;">
                        ${sizeObj.name} (${Number(sizeObj.price_after).toFixed(2)} د.أ)
                    </label>
                `;
            });
        }
    });
}

// 4. إضافة المنتج للسلة واحتساب الخصومات والإضافات بدقة
const addToCartBtn = document.getElementById('add-to-cart-btn');
if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
        const productId = document.getElementById('custom-product-select').value;
        if (!productId) return alert('يرجى اختيار منتج أولاً.');

        const prod = fetchedProducts.find(p => p.id == productId);
        const selectedSizeRadio = document.querySelector('input[name="selected-size"]:checked');
        const selectedSize = selectedSizeRadio ? selectedSizeRadio.value : 'افتراضي';
        let basePrice = selectedSizeRadio ? parseFloat(selectedSizeRadio.getAttribute('data-price')) : (prod.sizes[0] ? prod.sizes[0].price_after : 0);

        const leatherColor = document.getElementById('leather-color-select') ? document.getElementById('leather-color-select').value : 'أسود';
        const coverType = document.getElementById('cover-type-select') ? document.getElementById('cover-type-select').value : 'زجاج';
        const perfumeType = document.getElementById('perfume-type-select') ? document.getElementById('perfume-type-select').value : 'هوجو';

        // خصومات نوع الكفر
        if (coverType === 'أكريليك' || coverType === 'اكريليك') basePrice -= 3;
        if (coverType === 'بلا') basePrice -= 5;

        // إضافات الهدايا الإضافية (+5 لكل هدية)
        let selectedGifts = [];
        document.querySelectorAll('.extra-gift-chk:checked').forEach(chk => {
            selectedGifts.push(chk.value);
            basePrice += 5;
        });

        const engravingText = document.getElementById('engraving-text').value;
        const innerText = document.getElementById('inner-text').value;

        cart.push({
            id: Date.now(),
            productId: prod.id,
            title: prod.title,
            price: basePrice > 0 ? basePrice : 0,
            size: selectedSize,
            leatherColor,
            coverType,
            extraGifts: selectedGifts.join(', ') || 'بدون',
            perfumeType,
            engravingText,
            innerText,
            customImageUrl: currentUploadedImageUrl || ''
        });

        updateCartUI();
        document.getElementById('customization-form').reset();
        currentUploadedImageUrl = '';
        const previewContainer = document.getElementById('image-preview-container');
        if (previewContainer) previewContainer.style.display = 'none';
    });
}

// 5. ربط أحداث الشحن لإعادة التحديث اللحظي المباشر للمجموع الكلي
function setupShippingListeners() {
    const shippingCheckbox = document.getElementById('shipping-checkbox');
    const citySelect = document.getElementById('shipping-city-select');

    if (shippingCheckbox) {
        shippingCheckbox.addEventListener('change', () => {
            const cityWrapper = document.getElementById('city-select-wrapper');
            if (cityWrapper) cityWrapper.style.display = shippingCheckbox.checked ? 'block' : 'none';
            updateCartUI();
        });
    }

    if (citySelect) {
        citySelect.addEventListener('change', () => {
            updateCartUI();
        });
    }
}

// 6. حذف عنصر من السلة مع تحديث فوري للمجموع الكلي
window.removeCartItem = (itemId) => {
    cart = cart.filter(item => item.id !== itemId);
    updateCartUI();
};

// 7. تحديث السلة وإعادة حساب مجموع المنتجات وأجور الشحن والمجموع الكلي لحظياً
function updateCartUI() {
    const cartContainer = document.getElementById('cart-items');
    if (!cartContainer) return;
    cartContainer.innerHTML = '';

    if (cart.length === 0) {
        cartContainer.innerHTML = `<p class="empty-msg" style="color: var(--text-muted);">${translations[currentLang].empty_cart_msg}</p>`;
    } else {
        cart.forEach((item, index) => {
            cartContainer.innerHTML += `
                <div class="cart-item" style="display: flex; align-items: flex-start; gap: 12px; padding: 12px 0; border-bottom: 1px dashed var(--border-color); font-size: 0.9rem;">
                    ${item.customImageUrl ? `
                        <img src="${item.customImageUrl}" alt="" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px; border: 1px solid var(--gold-primary); flex-shrink: 0;">
                    ` : `<div style="width: 50px; height: 50px; background: rgba(197,160,89,0.1); border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; color: var(--text-muted); flex-shrink: 0;">بلا صورة</div>`}
                    <div style="flex-grow: 1;">
                        <strong>${index + 1}. ${item.title}</strong> (${item.size}) - ${Number(item.price).toFixed(2)} د.أ<br>
                        <small style="color: var(--text-muted);">جلد: ${item.leatherColor} | كفر: ${item.coverType} | عطر: ${item.perfumeType}</small><br>
                        <small style="color: var(--text-muted);">هدايا إضافية: ${item.extraGifts}</small><br>
                        <button type="button" onclick="window.removeCartItem(${item.id})" style="background: #e74c3c; color: white; border: none; padding: 2px 8px; border-radius: 4px; cursor: pointer; font-size: 0.75rem; margin-top: 4px;">❌ حذف المنتج</button>
                    </div>
                </div>
            `;
        });
    }

    const subtotal = cart.reduce((sum, item) => sum + Number(item.price), 0);
    const shippingCheckbox = document.getElementById('shipping-checkbox');
    const citySelect = document.getElementById('shipping-city-select');
    
    const isShippingChecked = shippingCheckbox ? shippingCheckbox.checked : true;
    const selectedShippingRate = citySelect ? parseFloat(citySelect.value) : 3.00;
    const shippingFee = cart.length > 0 && isShippingChecked ? selectedShippingRate : 0;
    
    const totalAmount = subtotal + shippingFee;

    const subtotalEl = document.getElementById('subtotal-val');
    const shippingEl = document.getElementById('shipping-val');
    const totalEl = document.getElementById('total-val');

    if (subtotalEl) subtotalEl.textContent = subtotal.toFixed(2);
    if (shippingEl) shippingEl.textContent = shippingFee.toFixed(2);
    if (totalEl) totalEl.textContent = totalAmount.toFixed(2);
}

// 8. جلب سجل العميل والطلبات السابقة من قاعدة البيانات
async function fetchCustomerHistoryAndProfile(phoneNorm, waNorm) {
    let profile = null;
    let pastOrders = [];

    try {
        const { data: profData } = await supabase
            .from('customer_profiles')
            .select('*')
            .eq('phone_normalized', phoneNorm)
            .single();
        if (profData) profile = profData;
    } catch (_) {}

    try {
        const { data: ordersData, error } = await supabase
            .from('orders')
            .select('*, order_items(*)')
            .or(`customer_phone_normalized.eq.${phoneNorm},whatsapp_phone_normalized.eq.${waNorm || phoneNorm}`)
            .order('created_at', { ascending: false });

        if (!error && Array.isArray(ordersData)) {
            pastOrders = ordersData;
        }
    } catch (err) {
        console.error('Error fetching customer orders history:', err);
    }

    return { profile, pastOrders };
}

// 9. حساب موثوقية العميل دون خصم أخطاء التصنيع والتوصيل
function calculateTrustMetrics(profile, pastOrders) {
    const ordersList = Array.isArray(pastOrders) ? pastOrders : [];
    const totalOrdersCount = ordersList.length;

    let deliveredCount = 0;
    let customerRejectedCount = 0;
    let companyFailedCount = 0;
    let shippingFailedCount = 0;
    let historicalSubtotal = 0;
    let historicalTotal = 0;
    const locationsSet = new Set();
    const reasonsList = [];
    const notesList = [];

    ordersList.forEach(ord => {
        historicalSubtotal += Number(ord.subtotal || 0);
        historicalTotal += Number(ord.total_amount || 0);
        if (ord.delivery_address) locationsSet.add(ord.delivery_address.trim());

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

    // المقام يستبعد أخطاء الشركة والتوصيل حتى لا يُظلم العميل
    const evaluatedDenominator = deliveredCount + customerRejectedCount;
    let trustScore = 100;
    let statusKey = 'new';

    if (totalOrdersCount === 0) {
        trustScore = 0;
        statusKey = 'new';
    } else if (evaluatedDenominator === 0) {
        // طلبات سابقة كلها قيد التنفيذ أو أخطاء شركة/شحن فقط
        trustScore = 100;
        statusKey = 'trusted';
    } else {
        trustScore = Math.round((deliveredCount / evaluatedDenominator) * 100);
        if (trustScore >= 80 && customerRejectedCount === 0) {
            statusKey = 'trusted';
        } else if (trustScore >= 50) {
            statusKey = 'watch';
        } else {
            statusKey = 'untrusted';
        }
    }

    if (profile && profile.manual_trust_override && profile.manual_trust_override !== 'auto') {
        statusKey = profile.manual_trust_override;
    }

    return {
        totalOrdersCount,
        deliveredCount,
        customerRejectedCount,
        companyFailedCount,
        shippingFailedCount,
        historicalSubtotal,
        historicalTotal,
        locations: Array.from(locationsSet),
        reasons: reasonsList,
        notes: notesList,
        trustScore,
        statusKey
    };
}

// 10. إنشاء أو تحديث سجل العميل مباشرة عند إرسال الطلبية
async function upsertCustomerProfileOnOrder({ phoneNorm, rawPhone, waNorm, customerName, address, subtotal, totalAmount, metrics }) {
    try {
        const existingNames = new Set(Array.isArray(metrics?.knownNames) ? metrics.knownNames : []);
        if (customerName) existingNames.add(customerName.trim());

        const existingLocs = new Set(metrics?.locations || []);
        if (address) existingLocs.add(address.trim());

        const existingPhones = new Set([rawPhone, phoneNorm, waNorm].filter(Boolean));

        const payload = {
            phone_normalized: phoneNorm,
            raw_phones: Array.from(existingPhones),
            known_names: Array.from(existingNames),
            delivery_locations: Array.from(existingLocs),
            total_orders: (metrics?.totalOrdersCount || 0) + 1,
            successful_orders: metrics?.deliveredCount || 0,
            customer_rejected_orders: metrics?.customerRejectedCount || 0,
            company_failed_orders: metrics?.companyFailedCount || 0,
            shipping_failed_orders: metrics?.shippingFailedCount || 0,
            total_subtotal: Number(((metrics?.historicalSubtotal || 0) + Number(subtotal || 0)).toFixed(2)),
            total_spent: Number(((metrics?.historicalTotal || 0) + Number(totalAmount || 0)).toFixed(2)),
            trust_score: metrics?.trustScore ?? 0,
            trust_status: metrics?.statusKey || 'new',
            updated_at: new Date().toISOString()
        };

        await supabase.from('customer_profiles').upsert(payload, { onConflict: 'phone_normalized' });
    } catch (err) {
        console.error('Error upserting customer_profiles:', err);
    }
}

// 11. بناء تقرير العميل في رأس رسالة الواتساب
function buildWhatsAppOrderReport({ orderId, verificationCode, customerName, rawPhone, waPhone, phoneNorm, waNorm, address, itemsCount, subtotal, totalAmount, metrics, lang }) {
    const isMatch = phoneNorm && waNorm && phoneNorm === waNorm;
    const matchLabelAr = isMatch ? 'متطابق مع رقم الهاتف ✅' : 'مختلف عن رقم الهاتف ⚠️ (يرجى التحقق)';
    const matchLabelEn = isMatch ? 'Matches primary phone ✅' : 'Differs from primary phone ⚠️ (Verify)';

    let trustBadgeAr = '';
    let trustBadgeEn = '';
    let newAlertAr = '';
    let newAlertEn = '';

    if (metrics.statusKey === 'new') {
        trustBadgeAr = '🆕 عميل جديد (أول طلبية)';
        trustBadgeEn = '🆕 New Customer (First Order)';
        newAlertAr = '🚨 *تنبيه:* العميل جديد ويجب التأكد من جدية العميل وتأكيد رقم الواتساب قبل البدء بالحفر والتصنيع.';
        newAlertEn = '🚨 *Alert:* New customer — verify seriousness and WhatsApp number before custom engraving/production.';
    } else if (metrics.statusKey === 'trusted') {
        trustBadgeAr = `✅ عميل موثوق (نسبة النجاح: ${metrics.trustScore}%)`;
        trustBadgeEn = `✅ Trusted Customer (Success Rate: ${metrics.trustScore}%)`;
    } else if (metrics.statusKey === 'watch') {
        trustBadgeAr = `⚠️ عميل تحت المراقبة (نسبة النجاح: ${metrics.trustScore}%)`;
        trustBadgeEn = `⚠️ Customer Under Watch (Success Rate: ${metrics.trustScore}%)`;
    } else {
        trustBadgeAr = `❌ عميل غير موثوق (نسبة النجاح: ${metrics.trustScore}%)`;
        trustBadgeEn = `❌ Untrusted Customer (Success Rate: ${metrics.trustScore}%)`;
    }

    const locsText = metrics.locations.length ? metrics.locations.join(' | ') : address;
    const reasonsText = metrics.reasons.length ? metrics.reasons.join(' | ') : (lang === 'en' ? 'None' : 'لا يوجد');
    const notesText = metrics.notes.length ? metrics.notes.join(' | ') : (lang === 'en' ? 'None' : 'لا يوجد');

    if (lang === 'en') {
        return (
            `🛡️ *CUSTOMER TRUST & HISTORY REPORT*\n` +
            `• *Trust Status:* ${trustBadgeEn}\n` +
            `${newAlertEn ? newAlertEn + '\n' : ''}` +
            `• *Verification Code:* #${verificationCode}\n` +
            `• *Phone vs WhatsApp:* ${rawPhone} / ${waPhone} (${matchLabelEn})\n` +
            `• *Previous Orders:* ${metrics.totalOrdersCount} (Delivered: ${metrics.deliveredCount} | Customer Rejected: ${metrics.customerRejectedCount} | Company/Shipping Faults Excluded: ${metrics.companyFailedCount + metrics.shippingFailedCount})\n` +
            `• *Previous Totals:* Subtotal ${metrics.historicalSubtotal.toFixed(2)} JOD | Total ${metrics.historicalTotal.toFixed(2)} JOD\n` +
            `• *Previous Locations:* ${locsText}\n` +
            `• *Non-Delivery Reasons:* ${reasonsText}\n` +
            `• *Evaluation & Notes:* ${notesText}\n` +
            `• *Admin Action:* Follow up order #${orderId} status, verify sender number & rate customer in Admin Panel.\n` +
            `==================================\n` +
            `✨ *NEW ORDER (#${orderId}) - AURA LUXURY GIFTING* ✨\n` +
            `👤 *Customer:* ${customerName} | *Phone:* ${rawPhone} | *WhatsApp:* ${waPhone}\n` +
            `📍 *Address:* ${address}\n` +
            `🛒 *Items Count:* ${itemsCount} | *Order Subtotal:* ${subtotal.toFixed(2)} JOD | *Order Total:* ${totalAmount.toFixed(2)} JOD\n` +
            `----------------------------------\n`
        );
    }

    return (
        `🛡️ *تقرير موثوقية وسجل العميل*\n` +
        `• *حالة الموثوقية:* ${trustBadgeAr}\n` +
        `${newAlertAr ? newAlertAr + '\n' : ''}` +
        `• *رمز التحقق:* #${verificationCode}\n` +
        `• *مقارنة الهاتف والواتساب:* ${rawPhone} / ${waPhone} (${matchLabelAr})\n` +
        `• *الطلبيات السابقة:* ${metrics.totalOrdersCount} (مستلمة: ${metrics.deliveredCount} | مرفوضة من العميل: ${metrics.customerRejectedCount} | أخطاء شركة/توصيل مستثناة: ${metrics.companyFailedCount + metrics.shippingFailedCount})\n` +
        `• *مجاميع الطلبيات السابقة:* الفرعي ${metrics.historicalSubtotal.toFixed(2)} د.أ | الإجمالي ${metrics.historicalTotal.toFixed(2)} د.أ\n` +
        `• *مواقع التسليم السابقة:* ${locsText}\n` +
        `• *أسباب عدم الاستلام:* ${reasonsText}\n` +
        `• *التقييم والملاحظات:* ${notesText}\n` +
        `• *تنبيه للإدارة:* يرجى متابعة حالة الطلبية (#${orderId})، مطابقة رقم الواتساب المرسل منه، وتقييم العميل في لوحة الإدارة.\n` +
        `==================================\n` +
        `✨ *طلب جديد (#${orderId}) - أورا للهدايا الفاخرة* ✨\n` +
        `👤 *العميل:* ${customerName} | *الهاتف:* ${rawPhone} | *الواتساب:* ${waPhone}\n` +
        `📍 *العنوان:* ${address}\n` +
        `🛒 *عدد المنتجات:* ${itemsCount} | *القيمة الفرعية:* ${subtotal.toFixed(2)} د.أ | *الإجمالي:* ${totalAmount.toFixed(2)} د.أ\n` +
        `----------------------------------\n`
    );
}

// 12. إرسال الطلبية وحفظها وتحديث سجل العميل وتوليد تقرير الواتساب المفصل
const orderSubmitForm = document.getElementById('order-submit-form');
if (orderSubmitForm) {
    orderSubmitForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (cart.length === 0) return alert('سلة الطلبات فارغة!');

        const name = document.getElementById('cust-name').value.trim();
        const phone = document.getElementById('cust-phone').value.trim() || '00962778060651';
        const waInputEl = document.getElementById('cust-whatsapp');
        const waPhone = (waInputEl && waInputEl.value.trim()) ? waInputEl.value.trim() : phone;
        const email = document.getElementById('cust-email').value.trim();
        const address = document.getElementById('cust-address').value.trim();

        const phoneNorm = normalizePhone(phone);
        const waNorm = normalizePhone(waPhone);
        const phoneMatchStatus = (phoneNorm && waNorm && phoneNorm === waNorm) ? 'matched' : 'mismatched';

        const { profile, pastOrders } = await fetchCustomerHistoryAndProfile(phoneNorm, waNorm);
        const metrics = calculateTrustMetrics(profile, pastOrders);

        const shippingCheckbox = document.getElementById('shipping-checkbox');
        const citySelect = document.getElementById('shipping-city-select');
        const isShippingChecked = shippingCheckbox ? shippingCheckbox.checked : true;
        const shippingFee = isShippingChecked && citySelect ? parseFloat(citySelect.value) : 0;

        const subtotal = cart.reduce((sum, item) => sum + Number(item.price), 0);
        const totalAmount = subtotal + shippingFee;
        const totalQuantity = cart.length;

        let createdOrderId = 'جديد';
        try {
            const { data: orderData, error } = await supabase.from('orders').insert([{
                customer_name: name,
                customer_phone: phone,
                customer_phone_normalized: phoneNorm,
                whatsapp_phone: waPhone,
                whatsapp_phone_normalized: waNorm,
                verification_code: currentVerificationCode,
                phone_match_status: phoneMatchStatus,
                customer_email: email,
                delivery_address: address,
                shipping_fee: shippingFee,
                subtotal: subtotal,
                total_amount: totalAmount,
                status: 'قيد المعالجة',
                failure_party: 'none',
                admin_notes: 'بانتظار متابعة الإدارة وتأكيد رقم الواتساب وتقييم العميل'
            }]).select().single();

            if (!error && orderData) {
                createdOrderId = orderData.id;
                const orderItems = cart.map(item => ({
                    order_id: orderData.id,
                    product_id: item.productId,
                    selected_size: item.size,
                    leather_color: item.leatherColor,
                    cover_type: item.coverType,
                    extra_gift: item.extraGifts,
                    perfume_type: item.perfumeType,
                    engraving_text: item.engravingText,
                    inner_text: item.innerText,
                    custom_image_url: item.customImageUrl,
                    unit_price: item.price
                }));
                await supabase.from('order_items').insert(orderItems);
            }
        } catch (dbErr) {
            console.error('DB order error:', dbErr);
        }

        // إنشاء أو تحديث سجل العميل فوراً عند إرسال الطلبية
        await upsertCustomerProfileOnOrder({
            phoneNorm,
            rawPhone: phone,
            waNorm,
            customerName: name,
            address,
            subtotal,
            totalAmount,
            metrics
        });

        const headerReportText = buildWhatsAppOrderReport({
            orderId: createdOrderId,
            verificationCode: currentVerificationCode,
            customerName: name,
            rawPhone: phone,
            waPhone,
            phoneNorm,
            waNorm,
            address,
            itemsCount: totalQuantity,
            subtotal,
            totalAmount,
            metrics,
            lang: currentLang
        });

        const detailedItemsList = cart.map((item, i) => 
            `📦 *المنتج (${i + 1}):* ${item.title}\n` +
            `  • الحجم: ${item.size}\n` +
            `  • لون الجلد: ${item.leatherColor}\n` +
            `  • الكفر: ${item.coverType}\n` +
            `  • الهدايا الإضافية: ${item.extraGifts}\n` +
            `  • العطر السويسري: ${item.perfumeType}\n` +
            `  • العبارة المحفورة: ${item.engravingText || 'بدون'}\n` +
            `  • عبارة داخلية: ${item.innerText || 'بدون'}\n` +
            `  • صورة العميل: ${item.customImageUrl || 'بدون'}\n` +
            `  • السعر: ${Number(item.price).toFixed(2)} د.أ`
        ).join('\n\n');

        const fullReportText = `${headerReportText}${detailedItemsList}\n----------------------------------\n📞 *للاستفسار والتواصل:* 00962778060651`;

        const storePhone = "962778060651";
        const whatsappUrl = `https://wa.me/${storePhone}?text=${encodeURIComponent(fullReportText)}`;
        window.open(whatsappUrl, '_blank');
        
        cart = [];
        updateCartUI();
        orderSubmitForm.reset();
        currentVerificationCode = generateVerificationCode();
        updateVerificationBadgeUI();
        setupPhoneAndWhatsAppSync();
        alert('✅ تم إرسال الطلبية وتسجيل ملف العميل وتحويلك إلى الواتساب!');
    });
}

function setupThemeAndLanguageToggles() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    const langBtn = document.getElementById('lang-toggle-btn');
    const htmlRoot = document.getElementById('html-root');

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
        });
    }

    if (langBtn) {
        langBtn.addEventListener('click', () => {
            currentLang = currentLang === 'ar' ? 'en' : 'ar';
            langBtn.textContent = currentLang === 'ar' ? 'EN' : 'AR';
            if (htmlRoot) {
                htmlRoot.setAttribute('lang', currentLang);
                htmlRoot.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');
            }
            document.querySelectorAll('[data-lang]').forEach(el => {
                const key = el.getAttribute('data-lang');
                if (translations[currentLang][key]) el.textContent = translations[currentLang][key];
            });
            document.querySelectorAll('[data-lang-placeholder]').forEach(el => {
                const key = el.getAttribute('data-lang-placeholder');
                if (translations[currentLang][key]) el.setAttribute('placeholder', translations[currentLang][key]);
            });
            renderProductsGrid();
            updateCartUI();
        });
    }
}