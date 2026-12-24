// =====================================================================
//  Shared code for index.html and admin.html. Same for every school.
// =====================================================================
window.MAX_RECEIPT_MB = 2;   // also enforced by the "receipts" bucket in setup.sql

window.escapeHTML = function (value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
};

window.peso = n => `₱${Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

window.ESKWELADOCS_STATUSES = [
    { id: 'Pending Payment Verification', badge: 'bg-amber-100 text-amber-900 border-amber-300', edge: '#fbbf24', short: 'Pending Verification', label: 'Payment Review', icon: 'fa-receipt' },
    { id: 'Processing Documents', badge: 'bg-blue-100 text-blue-900 border-blue-300', edge: '#60a5fa', short: 'Processing Documents', label: 'Processing', icon: 'fa-gears' },
    { id: 'Ready for Pickup', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300', edge: '#34d399', short: 'Ready for Pickup / Shipped', label: 'Ready / Shipped', icon: 'fa-box-archive' },
    { id: 'Completed', badge: 'bg-slate-100 text-slate-900 border-slate-300', edge: '#94a3b8', short: 'Completed', label: 'Completed', icon: 'fa-circle-check' }
];

// Older records saved "Pending Verification"; treat them as the same status
window.normalizeStatus = function (s) {
    return s === 'Pending Verification' ? 'Pending Payment Verification' : (s || 'Pending Payment Verification');
};

window.isCloudConfigured = function () {
    const c = window.ESKWELADOCS_CONFIG;
    return Boolean(c.SUPABASE_URL && c.SUPABASE_ANON_KEY);
};

// ---------- School settings ----------
const DEMO_SETTINGS = {
    portalName: 'EskwelaDocs', tagline: 'School documents made easy',
    schoolName: 'Sample School (Demo)', schoolYear: 'SY 2026-2027', themeColor: '#0277b6', logo: '', privacyContact: '',
    paymentMethods: [
        { name: 'GCash', accountName: 'DEMO ONLY - DO NOT PAY', accountNumber: '09000000000', qr: '', active: true },
        { name: 'Maya', accountName: 'DEMO ONLY - DO NOT PAY', accountNumber: '09000000000', qr: '', active: true },
        { name: 'Bank transfer', accountName: 'DEMO ONLY - DO NOT PAY', accountNumber: '0000-0000-00', qr: '', active: true }
    ],
    deliveryMethods: [
        { name: 'Pick up at school', fee: 0, needsAddress: false, note: '', active: true },
        { name: 'LBC', fee: 150, needsAddress: true, note: '', active: true },
        { name: 'Lalamove (same day)', fee: 0, needsAddress: true, note: 'You pay the rider on delivery', active: true }
    ],
    requestsOpen: true,
    documents: [
        { name: 'Transcript of Records (TOR)', price: 300, active: true },
        { name: 'Certificate of Graduation', price: 150, active: true },
        { name: 'Certificate of Enrollment / Registration', price: 100, active: true },
        { name: 'Certificate of Good Moral Character', price: 150, active: true },
        { name: 'Diploma (Duplicate Copy)', price: 500, active: true },
        { name: 'Form 137 / SF10 (School-to-School Transfer)', price: 200, active: true }
    ]
};

// client is null in demo mode. Throws if the settings cannot be loaded.
window.loadPortalSettings = async function (client, includeHidden = false) {
    if (!window.isCloudConfigured()) {
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem('eskweladocs_demo_settings')); } catch (e) {}
        const s = { ...DEMO_SETTINGS, ...saved };
        return { ...s, documents: s.documents.filter(d => includeHidden || d.active), paymentMethods: s.paymentMethods.filter(m => includeHidden || m.active),
            deliveryMethods: s.deliveryMethods.filter(w => includeHidden || w.active) };
    }
    if (!client) throw new Error('Not connected');
    const { data, error } = await client.rpc('get_portal_settings', { p_all: includeHidden });
    if (error || !data) throw error || new Error('No settings found');
    return data;
};

window.savePortalSettings = async function (client, settings) {
    if (!window.isCloudConfigured()) {
        localStorage.setItem('eskweladocs_demo_settings', JSON.stringify(settings));
        return;
    }
    const { error } = await client.rpc('save_portal_settings', { p: settings });
    if (error) throw error;
};

window.isImageData = v => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v || '');

// "Method: reference" for new requests, and older ones that only had GCash
window.paymentOf = r => ({ method: r.paymentMethod || (r.gcashRef ? 'GCash' : ''), ref: r.paymentRef || r.gcashRef || '' });

// Link that opens the pinned spot in Google Maps, or '' when there is no valid pin
window.mapLink = l => l && Number.isFinite(l.lat) && Number.isFinite(l.lng) ? `https://www.google.com/maps?q=${l.lat},${l.lng}` : '';

window.formatAccount = n => String(n || '').replace(/^(09\d{2})(\d{3})(\d{4})$/, '$1-$2-$3');

window.applyBranding = function (s, pageTitle) {
    document.querySelectorAll('[data-setting]').forEach(el => { el.textContent = s[el.dataset.setting] || ''; });
    document.title = pageTitle ? `${pageTitle} - ${s.portalName}` : [s.portalName, s.schoolName].filter(Boolean).join(' - ');
    if (/^#[0-9a-f]{6}$/i.test(s.themeColor)) document.documentElement.style.setProperty('--brand', s.themeColor);
    const logo = document.getElementById('schoolLogo');
    const hasLogo = window.isImageData(s.logo);
    logo.classList.toggle('hidden', !hasLogo);
    document.getElementById('defaultLogo').style.display = hasLogo ? 'none' : '';   // the icon font overrides .hidden
    if (hasLogo) logo.src = s.logo; else logo.removeAttribute('src');
};

// Contrast of white text on a color (4.5 or more is comfortable to read)
window.contrastWithWhite = function (hex) {
    const [r, g, b] = [1, 3, 5].map(i => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
};

// Every shade comes from one school color
document.documentElement.style.setProperty('--brand', '#0277b6');
window.ESKWELADOCS_COLORS = {
    head: 'color-mix(in srgb, var(--brand) 42%, #101a2b)',
    brand: {
        50: 'color-mix(in srgb, var(--brand) 6%, white)',
        100: 'color-mix(in srgb, var(--brand) 14%, white)',
        200: 'color-mix(in srgb, var(--brand) 32%, white)',
        500: 'var(--brand)', 600: 'var(--brand)',
        700: 'color-mix(in srgb, var(--brand) 82%, black)',
        800: 'color-mix(in srgb, var(--brand) 68%, black)',
        900: 'color-mix(in srgb, var(--brand) 42%, #101a2b)'
    }
};

// ---------- Public demo (config.demo.js) ----------
// Made-up requests, kept only in the visitor's own browser.
window.isPublicDemo = () => Boolean(window.ESKWELADOCS_CONFIG.PUBLIC_DEMO) && !window.isCloudConfigured();
window.DEMO_TRACK = { code: 'ED-DEMO-SAMPLE22', student: '2024-0002' };

window.resetDemo = function () {
    const ago = hours => new Date(Date.now() - hours * 3600000).toISOString();
    const row = (code, n, name, level, year, documents, purpose, way, fee, address, location, amount, paymentMethod, paymentRef, status, hours) => ({
        refCode: code, studentId: `2024-000${n}`, fullName: name, contactNumber: `0900000000${n}`, email: `student${n}@example.com`,
        academicLevel: level, yearAttended: year, documents, purpose, fulfillment: way, deliveryFee: fee, deliveryAddress: address, location,
        amount, paymentMethod, paymentAccount: '09000000000', paymentRef, status, requestDate: ago(hours), consentAt: ago(hours)
    });
    const SHS = 'Senior High School', COL = 'College / Undergraduate', ALU = 'Alumni / Graduate';
    const rows = [
        row('ED-DEMO-SAMPLE66', 6, 'Sample Student F', COL, '2026', ['Certificate of Enrollment / Registration'], 'Personal Copy', 'Pick up at school', 0, '', null, 100, 'Maya', 'DEMO100006', 'Pending Payment Verification', 2),
        row('ED-DEMO-SAMPLE55', 5, 'Sample Student E', ALU, '2023', ['Transcript of Records (TOR)', 'Certificate of Graduation'], 'Employment', 'LBC', 150, '1 Sample Street, Sample Barangay, Manila', { lat: 14.5826, lng: 120.9787 }, 600, 'GCash', 'DEMO100005', 'Pending Payment Verification', 7),
        row('ED-DEMO-SAMPLE44', 4, 'Sample Student D', SHS, '2026', ['Certificate of Good Moral Character'], 'Further Studies', 'Pick up at school', 0, '', null, 150, 'GCash', 'DEMO100005', 'Pending Payment Verification', 9),
        row('ED-DEMO-SAMPLE22', 2, 'Sample Student B', ALU, '2022', ['Transcript of Records (TOR)'], 'Board Exam', 'Pick up at school', 0, '', null, 300, 'GCash', 'DEMO100002', 'Processing Documents', 30),
        row('ED-DEMO-SAMPLE33', 3, 'Sample Student C', COL, '2025', ['Form 137 / SF10 (School-to-School Transfer)'], 'Further Studies', 'Lalamove (same day)', 0, '2 Sample Avenue, Sample Barangay, Quezon City', { lat: 14.6511, lng: 121.0493 }, 200, 'Bank transfer', 'DEMO100003', 'Ready for Pickup', 52),
        row('ED-DEMO-SAMPLE11', 1, 'Sample Student A', ALU, '2020', ['Diploma (Duplicate Copy)'], 'Personal Copy', 'Pick up at school', 0, '', null, 500, 'Maya', 'DEMO100001', 'Completed', 120)
    ];
    localStorage.setItem('edulink_requests', JSON.stringify(rows));
    localStorage.removeItem('eskweladocs_demo_settings');
    localStorage.removeItem('eskweladocs_demo_records');
};
if (window.isPublicDemo()) {
    try { if (!localStorage.getItem('edulink_requests')) window.resetDemo(); } catch (e) { console.warn('Demo data not saved', e); }
}

// ---------- Install as an app ----------
(function () {
    let installPrompt = null;
    const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const button = () => document.getElementById('installBtn');
    const refresh = () => { if (button()) button().classList.toggle('hidden', isInstalled()); };

    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
    window.addEventListener('appinstalled', () => { installPrompt = null; if (button()) button().classList.add('hidden'); });
    window.addEventListener('DOMContentLoaded', refresh);
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('App install not available', e)));
    }

    window.installApp = async function () {
        if (installPrompt) {
            const ask = installPrompt;
            installPrompt = null;   // a browser prompt can be used only once
            await ask.prompt();
            return;
        }
        // Browsers without their own prompt (iPhone, or the prompt was already used)
        const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        const steps = iphone
            ? ['Open this page in <b>Safari</b>.', 'Tap the <b>Share</b> button.', 'Tap <b>Add to Home Screen</b>, then <b>Add</b>.']
            : ['Open this page in <b>Chrome</b> or <b>Edge</b>.', 'Open the browser menu (three dots).', 'Choose <b>Install app</b> or <b>Add to Home screen</b>. In Edge on a computer, look under <b>Apps</b>.'];
        let box = document.getElementById('installHelp');
        if (!box) {
            box = document.createElement('dialog');
            box.id = 'installHelp';
            box.className = 'rounded-xl p-6 max-w-sm w-[calc(100%-2rem)] text-slate-800';
            document.body.appendChild(box);
        }
        box.innerHTML = `<h2 class="text-lg font-bold mb-3">Install the app</h2>
            <ol class="list-decimal pl-5 space-y-2 text-sm">${steps.map(s => `<li>${s}</li>`).join('')}</ol>
            <p class="text-sm text-slate-500 mt-3">Opened from Messenger or Facebook? Open the link in your browser first.</p>
            <form method="dialog"><button class="mt-4 w-full bg-brand-600 text-white font-semibold py-2.5 rounded-lg">Got it</button></form>`;
        box.showModal();
    };
})();
