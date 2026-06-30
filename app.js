// ============================================================
//  THAR PORTAL — APPLICATION LOGIC
// ============================================================

// ---- State ----
let state = {
  color: 'Red Rage',
  colorPrice: 0,
  variant: 'LX Hard Top',
  variantPrice: 0,
  engine: 'Diesel',
  enginePrice: 0,
  trans: 'Manual',
  transPrice: 0,
  activeCoupons: {},   // e.g. { 'VIP_DINESH': true, 'VIDYANIKETAN': true }
};

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  initFromConfig();
  startCountdown();
  initScrollEffects();
  initNavbarScroll();

  // Bind form changes to summary updates
  const varSelect   = document.getElementById('variant-select');
  const colorSelect = document.getElementById('color-select');
  if (varSelect)   varSelect.addEventListener('change', updateStateFromForm);
  if (colorSelect) colorSelect.addEventListener('change', updateStateFromForm);

  updateStateFromForm();
});

// ---- Sync form dropdowns → state ----
function updateStateFromForm() {
  const varSelect   = document.getElementById('variant-select');
  const colorSelect = document.getElementById('color-select');

  if (colorSelect) {
    state.color = colorSelect.value;
    if (state.color === 'Galaxy Grey')   state.colorPrice = 5000;
    else if (state.color === 'Burnt Sienna') state.colorPrice = 10000;
    else state.colorPrice = 0;
  }

  if (varSelect) {
    const val = varSelect.value;
    if (val.includes('AX(O)')) {
      state.variant     = 'AX (O) Top';
      state.variantPrice = 150000;
    } else {
      state.variant     = 'LX Hard Top';
      state.variantPrice = 0;
    }
    state.engine      = val.includes('Petrol') ? 'Petrol'    : 'Diesel';
    state.enginePrice = val.includes('Petrol') ? 30000       : 0;
    state.trans       = val.includes('Auto')   ? 'Automatic' : 'Manual';
    state.transPrice  = val.includes('Auto')   ? 50000       : 0;
  }

  updatePriceDisplay();
}

// ---- Config Init ----
function initFromConfig() {
  if (typeof SITE_CONFIG === 'undefined') return;

  const baseFmt = formatINR(SITE_CONFIG.basePrice);

  // Offer banner
  const totalCouponAmt = Object.values(SITE_CONFIG.promoCodes || {}).reduce((s, c) => s + c.discount, 0);
  const finalIfAll     = SITE_CONFIG.basePrice - totalCouponAmt;
  const savingsPct     = Math.round((totalCouponAmt / SITE_CONFIG.basePrice) * 100);

  setEl('offer-original-price',    baseFmt);
  setEl('offer-discounted-price',  formatINR(Math.max(finalIfAll, 0)));
  setEl('offer-savings-display',   formatINR(totalCouponAmt));
  setEl('offer-savings-badge',     `You save ${formatINR(totalCouponAmt)} — That's ${savingsPct}% off!`);

  // Hero badge
  setEl('hero-price-display', `${baseFmt}*`);

  // Load images from config
  const heroImg  = document.getElementById('hero-car-img');
  const specsImg = document.querySelector('.specs-image img');
  if (heroImg  && SITE_CONFIG.carHeroImage) heroImg.src  = SITE_CONFIG.carHeroImage;
  if (specsImg && SITE_CONFIG.carHeroImage) specsImg.src = SITE_CONFIG.carHeroImage;

  updatePriceDisplay();
}

// ---- Helpers ----
function setEl(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function formatINR(num) {
  return '₹' + Math.max(num, 0).toLocaleString('en-IN');
}

// ---- Coupon discount total ----
function getTotalCouponDiscount() {
  if (typeof SITE_CONFIG === 'undefined') return 0;
  return Object.keys(state.activeCoupons).reduce((sum, key) => {
    const c = SITE_CONFIG.promoCodes[key];
    return c ? sum + c.discount : sum;
  }, 0);
}

// ---- Total vehicle price ----
function totalPrice() {
  const base    = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG.basePrice : 2299000;
  const addons  = state.colorPrice + state.variantPrice + state.enginePrice + state.transPrice;
  return Math.max(base + addons - getTotalCouponDiscount(), 0);
}

// ---- Toggle coupon on/off ----
function toggleCoupon(couponKey) {
  if (state.activeCoupons[couponKey]) {
    delete state.activeCoupons[couponKey];
  } else {
    state.activeCoupons[couponKey] = true;
  }

  // Get the card's CSS id from config
  const cfg = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG.promoCodes[couponKey] : null;
  const id  = cfg ? cfg.id : null;

  if (id) {
    const card = document.getElementById('coupon-card-' + id);
    if (card) card.classList.toggle('selected', !!state.activeCoupons[couponKey]);
  }

  updateCouponStrip();
  updatePriceDisplay();
}

// ---- Update the "Total Discount" strip below coupon grid ----
function updateCouponStrip() {
  const strip  = document.getElementById('coupon-total-strip');
  const amount = document.getElementById('coupon-total-amount');
  const total  = getTotalCouponDiscount();
  if (!strip) return;

  if (total > 0) {
    strip.style.display = 'flex';
    if (amount) amount.textContent = formatINR(total);
  } else {
    strip.style.display = 'none';
  }
}

// ---- Update order summary card ----
function updateOrderSummary(newPrice) {
  const base         = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG.basePrice : 2299000;
  const addons       = state.colorPrice + state.variantPrice + state.enginePrice + state.transPrice;
  const originalTotal = base + addons;
  const discount     = getTotalCouponDiscount();
  const pct          = discount > 0 ? Math.round((discount / originalTotal) * 100) : 0;

  // Original price row
  setEl('summary-original-price', formatINR(originalTotal));

  // Model / variant / colour
  const name = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG.carName : 'Dinesh Limited Thar';
  setEl('summary-model',   name + ' ' + state.variant);
  setEl('summary-variant', state.engine + ' · ' + state.trans);
  setEl('summary-color',   state.color);

  // Applied coupons block
  const couponBlock = document.getElementById('summary-coupons-applied');
  const couponList  = document.getElementById('summary-coupons-list');
  const discRow     = document.getElementById('summary-discount-row');
  const pctEl       = document.getElementById('summary-savings-pct');

  const activeKeys = Object.keys(state.activeCoupons);
  if (activeKeys.length > 0 && couponBlock && couponList) {
    couponBlock.style.display = 'block';
    couponList.innerHTML = activeKeys.map(k => {
      const c = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG.promoCodes[k] : null;
      const label = c ? c.title : k;
      const amt   = c ? formatINR(c.discount) : '';
      return `<div class="summary-coupon-item">${label} — <strong>${amt} off</strong></div>`;
    }).join('');
    if (discRow) {
      discRow.style.display = 'flex';
      setEl('summary-total-discount', '-' + formatINR(discount));
    }
    if (pctEl) {
      pctEl.style.display = 'block';
      pctEl.textContent = `🎉 You're saving ${pct}% on this vehicle!`;
    }
  } else {
    if (couponBlock) couponBlock.style.display = 'none';
    if (discRow)     discRow.style.display     = 'none';
    if (pctEl)       pctEl.style.display       = 'none';
  }

  // Final price — animate
  const priceEl = document.getElementById('summary-price');
  if (priceEl) {
    animatePriceCounter(priceEl, newPrice);
  }
}

// ---- Animated price counter ----
let _priceAnimFrame = null;
function animatePriceCounter(el, targetNum) {
  // Get current displayed value
  const current = parseInt((el.textContent || '').replace(/[₹,]/g, '')) || targetNum;
  if (current === targetNum) { el.textContent = formatINR(targetNum); return; }

  el.classList.remove('price-animating');
  void el.offsetWidth; // reflow
  el.classList.add('price-animating');

  const duration = 700;
  const start    = performance.now();
  const startVal = current;
  const diff     = targetNum - startVal;

  if (_priceAnimFrame) cancelAnimationFrame(_priceAnimFrame);

  function step(now) {
    const pct    = Math.min((now - start) / duration, 1);
    const ease   = 1 - Math.pow(1 - pct, 3); // easeOutCubic
    const val    = Math.round(startVal + diff * ease);
    el.textContent = formatINR(val);
    if (pct < 1) {
      _priceAnimFrame = requestAnimationFrame(step);
    } else {
      el.textContent = formatINR(targetNum);
    }
  }
  _priceAnimFrame = requestAnimationFrame(step);
}

// ---- Price Display (main refresh) ----
function updatePriceDisplay() {
  const price = totalPrice();
  updateOrderSummary(price);
  // Also update hero price badge
  const base = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG.basePrice : 2299000;
  setEl('hero-price-display', formatINR(base) + '*');
}

// ---- Booking Form Submission ----
function handleBooking(e) {
  e.preventDefault();
  const btn = document.getElementById('submit-btn');
  btn.textContent = '⏳ Processing...';
  btn.disabled = true;
  btn.style.opacity = '0.7';

  setTimeout(() => {
    showConfirmation();
    btn.textContent = '🚗 Confirm My Booking';
    btn.disabled = false;
    btn.style.opacity = '1';
  }, 2200);
}

function showConfirmation() {
  const firstName  = document.getElementById('first-name').value;
  const lastName   = document.getElementById('last-name').value;
  const phone      = document.getElementById('phone').value;
  const colorSel   = document.getElementById('color-select').value;
  const variantSel = document.getElementById('variant-select').value;

  const orderId = 'MHT-2024-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const price   = formatINR(totalPrice());
  const name    = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG.carName : 'Dinesh Limited Thar';

  setEl('confirm-order-id', orderId);
  setEl('confirm-name',     firstName + ' ' + lastName);
  setEl('confirm-phone',    phone || '—');
  setEl('confirm-car',      name + ' ' + state.variant);
  setEl('confirm-color',    colorSel);
  setEl('confirm-price',    price);

  const screen = document.getElementById('confirmation-screen');
  screen.classList.add('show');
  document.body.style.overflow = 'hidden';
  window.scrollTo(0, 0);
}

function closeConfirmation() {
  const screen = document.getElementById('confirmation-screen');
  screen.classList.remove('show');
  document.body.style.overflow = '';
  document.getElementById('booking-form').reset();
}

// ---- Countdown Timer ----
function startCountdown() {
  let targetTime = new Date().getTime() + (23 * 3600 + 47 * 60 + 12) * 1000;

  function tick() {
    const now  = new Date().getTime();
    let diff   = targetTime - now;
    if (diff < 0) {
      targetTime = new Date().getTime() + (23 * 3600 + 59 * 60 + 59) * 1000;
      diff = 0;
    }
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    setEl('cd-hours', String(h).padStart(2, '0'));
    setEl('cd-mins',  String(m).padStart(2, '0'));
    setEl('cd-secs',  String(s).padStart(2, '0'));
  }

  tick();
  setInterval(tick, 1000);
}

// ---- Scroll Helpers ----
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function scrollToBooking() { scrollToSection('booking'); }

// ---- Navbar Scroll ----
function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });
}

// ---- Scroll Animations ----
function initScrollEffects() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
}

// ============================================================
//  EASTER EGG
// ============================================================

let _emojiInterval = null;
let _confettiInterval = null;
let _messageCycle = null;

const EASTER_MESSAGES = [
  { title: "Dinesh Dance Mode! 💃", sub: "Mission Failed Successfully" },
  { title: "Bhai ne click kar diya! 🤣", sub: "We told you not to..." },
  { title: "ERROR 404: Self Control Not Found", sub: "😂 Classic Dinesh Move" },
  { title: "Congratulations!", sub: "You have unlocked: Curiosity Achievement 🏆" },
  { title: "अरे यार! 😂", sub: "Bola tha mat click karo..." },
];

function launchEasterEgg() {
  const overlay = document.getElementById('easter-overlay');
  if (!overlay) return;
  overlay.style.display = 'block';
  document.body.style.overflow = 'hidden';

  // Clear containers
  const photoContainer    = document.getElementById('photo-container');
  const confettiContainer = document.getElementById('confetti-container');
  const emojiContainer    = document.getElementById('easter-emojis');
  if (photoContainer)    photoContainer.innerHTML    = '';
  if (confettiContainer) confettiContainer.innerHTML = '';
  if (emojiContainer)    emojiContainer.innerHTML    = '';

  // Place floating photo cards at corners + center
  const photos = (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.easterEggPhotos)
    ? SITE_CONFIG.easterEggPhotos
    : ['images/dinesh_hero.jpg', 'images/thar_hero.png'];

  const placements = [
    { top: '8%',  left: '4%',  anim: 'float-tl 4s ease-in-out infinite' },
    { top: '8%',  right: '4%', anim: 'float-tr 3.5s ease-in-out infinite' },
    { bottom: '12%', left: '4%', anim: 'float-bl 5s ease-in-out infinite' },
    { bottom: '12%', right: '4%', anim: 'float-br 4.5s ease-in-out infinite' },
    { top: '30%', left: '8%',  anim: 'float-bounce 3s ease-in-out infinite' },
    { top: '30%', right: '8%', anim: 'float-bounce 3.8s ease-in-out infinite reverse' },
  ];

  placements.forEach((pos, i) => {
    const src  = photos[i % photos.length];
    const card = document.createElement('div');
    card.className = 'photo-card';
    Object.assign(card.style, {
      animation: pos.anim,
      animationDelay: (i * 0.2) + 's',
      ...Object.fromEntries(Object.entries(pos).filter(([k]) => k !== 'anim'))
    });
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Dinesh';
    card.appendChild(img);
    if (photoContainer) photoContainer.appendChild(card);
  });

  // Confetti burst
  const colors = ['#e8001d','#c8972e','#f0c060','#ffffff','#3b82f6','#22c55e','#a855f7'];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size  = (6 + Math.random() * 10) + 'px';
    const left  = Math.random() * 100;
    const delay = Math.random() * 2;
    const dur   = 2.5 + Math.random() * 3;
    const drift = (Math.random() - 0.5) * 200;
    piece.style.cssText = `
      background:${color}; width:${size}; height:${size};
      left:${left}%; animation-duration:${dur}s;
      animation-delay:${delay}s; --drift:${drift}px;
      border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
    `;
    if (confettiContainer) confettiContainer.appendChild(piece);
  }

  // Recurring emoji rain
  const emojis = ['😂','🤣','🚗','👑','💃','🕺','🔥','💥','🎉','🎊','😈','💀','🤙','😎'];
  _emojiInterval = setInterval(() => {
    if (!emojiContainer) return;
    const emoji = document.createElement('div');
    emoji.className = 'easter-emoji';
    emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const left = Math.random() * 95;
    const dur  = 3 + Math.random() * 3;
    emoji.style.cssText = `left:${left}%; animation-duration:${dur}s; font-size:${24 + Math.random()*28}px;`;
    emojiContainer.appendChild(emoji);
    setTimeout(() => emoji.remove(), dur * 1000 + 500);
  }, 400);

  // Cycle messages
  let msgIdx = 0;
  function cycleMsg() {
    const m = EASTER_MESSAGES[msgIdx % EASTER_MESSAGES.length];
    setEl('easter-message', ''); // reset then re-populate
    const msgEl = document.getElementById('easter-message');
    if (msgEl) {
      msgEl.innerHTML = `
        <div class="easter-msg-icon">😂</div>
        <div class="easter-msg-title">${m.title}</div>
        <div class="easter-msg-sub">${m.sub}</div>
      `;
      msgEl.style.animation = 'none';
      void msgEl.offsetWidth;
      msgEl.style.animation = '';
    }
    msgIdx++;
  }
  cycleMsg();
  _messageCycle = setInterval(cycleMsg, 3000);
}

function exitEasterEgg() {
  const overlay = document.getElementById('easter-overlay');
  if (overlay) overlay.style.display = 'none';
  document.body.style.overflow = '';
  if (_emojiInterval)    { clearInterval(_emojiInterval);    _emojiInterval   = null; }
  if (_messageCycle)     { clearInterval(_messageCycle);     _messageCycle    = null; }
  // Clear containers
  const photoContainer    = document.getElementById('photo-container');
  const confettiContainer = document.getElementById('confetti-container');
  const emojiContainer    = document.getElementById('easter-emojis');
  if (photoContainer)    photoContainer.innerHTML    = '';
  if (confettiContainer) confettiContainer.innerHTML = '';
  if (emojiContainer)    emojiContainer.innerHTML    = '';
}

// ============================================================
//  BAD BOY MODAL
// ============================================================

function showBadBoyModal() {
  const modal = document.getElementById('badboy-modal');
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeBadBoyModal() {
  const modal = document.getElementById('badboy-modal');
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

function confirmBadBoy() {
  // Apply the free car coupon
  state.activeCoupons['FREE_CAR_BADBOY'] = true;
  closeBadBoyModal();
  updateCouponStrip();
  updatePriceDisplay();

  // Show a green "CAR IS FREE!" toast
  showFreeCarToast();

  // Scroll to booking after a short delay
  setTimeout(() => scrollToBooking(), 1200);
}

function showFreeCarToast() {
  // Create toast element
  let toast = document.getElementById('free-car-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'free-car-toast';
    toast.className = 'free-car-toast';
    toast.innerHTML = '🎉 Dinesh is a Bad Boy! Car is now FREE! ₹0';
    document.body.appendChild(toast);
  }

  // Trigger animation
  setTimeout(() => toast.classList.add('show'), 50);

  // Hide after 4 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 500);
  }, 4000);
}
