// ════════════════════════════════════════════════════════════════
// PATIENT PORTAL — المختصر دنتال
// واجهة المريض المستقلة (portal.html)
// ════════════════════════════════════════════════════════════════

const PortalDB = {
  KEY: 'mukhtasar_portal_db',

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return this._seed();
      const parsed = JSON.parse(raw);
      // Ensure all sections exist
      return Object.assign(this._defaults(), parsed);
    } catch (e) {
      console.warn('PortalDB load failed:', e);
      return this._seed();
    }
  },

  save(data) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('PortalDB save failed:', e);
    }
  },

  _defaults() {
    return {
      clinic: {
        name: 'المختصر دنتال',
        nameEn: 'Mukhtasar Dental',
        whatsapp: '9647810151042',
        location: 'الفلوجة - شارع الثرثار',
        mapsUrl: 'https://maps.google.com/?q=Fallujah+Iraq',
        hours: '٩ صباحاً - ٩ مساءً'
      },
      services: [],
      offers: [],
      articles: [],
      videos: [],
      pharmacyBanner: null,
      friendApps: []
    };
  },

  _seed() {
    const seed = {
      clinic: this._defaults().clinic,
      services: [
        { id: 's1', icon: '🦷', title: 'علاج الأسنان العام', description: 'فحص وعلاج شامل لجميع مشاكل الأسنان', featured: true },
        { id: 's2', icon: '✨', title: 'تبييض الأسنان', description: 'تبييض احترافي بأحدث التقنيات', featured: false },
        { id: 's3', icon: '🪥', title: 'تقويم الأسنان', description: 'تقويم معدني، شفاف، وداخلي', featured: true },
        { id: 's4', icon: '🦴', title: 'زراعة الأسنان', description: 'زراعات بمواد عالية الجودة وضمان طويل', featured: true },
        { id: 's5', icon: '😁', title: 'تجميل الابتسامة', description: 'فينير، تيجان وابتسامة هوليوود', featured: false },
        { id: 's6', icon: '👶', title: 'أسنان الأطفال', description: 'رعاية متخصصة لأسنان الصغار', featured: false }
      ],
      offers: [
        {
          id: 'o1', icon: '🎁',
          title: 'باقة تنظيف وتلميع',
          description: 'تنظيف كامل + جلسة تلميع + استشارة',
          oldPrice: 40000, newPrice: 25000,
          validUntil: '٢٠٢٦/٠٦/٣٠',
          featured: true
        },
        {
          id: 'o2', icon: '✨',
          title: 'خصم على تبييض الأسنان',
          description: 'تبييض احترافي بنتائج فورية',
          oldPrice: 150000, newPrice: 100000,
          validUntil: '٢٠٢٦/٠٧/١٥',
          featured: false
        }
      ],
      articles: [
        {
          id: 'a1',
          title: '٥ نصائح للحفاظ على صحة الأسنان',
          excerpt: 'تعلم العادات اليومية البسيطة التي تحافظ على ابتسامتك مدى الحياة',
          body: 'المحتوى الكامل للمقال...',
          category: 'العناية اليومية',
          publishedAt: Date.now() - 86400000
        },
        {
          id: 'a2',
          title: 'متى يجب زيارة طبيب الأسنان؟',
          excerpt: 'علامات تخبرك أنك بحاجة لزيارة طبيب الأسنان فوراً',
          body: 'المحتوى الكامل للمقال...',
          category: 'إرشادات طبية',
          publishedAt: Date.now() - 172800000
        }
      ],
      videos: [
        { id: 'v1', title: 'الطريقة الصحيحة لتفريش الأسنان', youtubeId: 'dQw4w9WgXcQ', duration: '3:45' },
        { id: 'v2', title: 'كيف تختار فرشاة ومعجون الأسنان؟', youtubeId: 'dQw4w9WgXcQ', duration: '5:12' }
      ],
      pharmacyBanner: {
        enabled: true,
        name: 'صيدلية الوارف',
        tagline: 'للمواد الطبية والمستلزمات',
        feature: '🚀 توصيل سريع',
        whatsapp: '9647810151042',
        url: 'https://fancy-thunder-eaf7.supernet2009.workers.dev'
      },
      friendApps: [
        { id: 'f1', icon: '🎓', name: 'عبقرينو', description: 'منصة تعليمية للصف السادس', url: 'https://blue-tooth-e432.supernet2009.workers.dev' },
        { id: 'f2', icon: '📖', name: 'المصحف الجامع', description: 'تطبيق إسلامي شامل', url: 'https://raspy-base-a697.ahmedthyab2017.workers.dev' },
        { id: 'f3', icon: '🩺', name: 'دليل أطباء الفلوجة', description: '٤٥٠ طبيب في ٢٢ تخصص', url: '#' }
      ]
    };
    this.save(seed);
    return seed;
  }
};

// ════════════════════════════════════════════════════════════════
// PORTAL MAIN
// ════════════════════════════════════════════════════════════════
const Portal = {
  data: null,

  init() {
    this.data = PortalDB.load();
    this._mergeMainConfig(); // pull clinic numbers/info configured in the main app
    this._renderServices();
    this._renderOffers();
    this._renderArticles();
    this._renderVideos();
    this._renderPharmacyBanner();
    this._renderFriendApps();
    this._populateBookingServices();
    this._setupContact();
    this._bindForms();
    this._setupScrollAnimations();
  },

  _esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  _waLink(phone, message) {
    return `https://wa.me/${this._normWa(phone)}?text=${encodeURIComponent(message)}`;
  },

  // Normalize an Iraqi phone to international digits (07.. → 9647..)
  _normWa(phone) {
    let d = String(phone || '').replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    else if (d.startsWith('0')) d = '964' + d.slice(1);
    else if (d && !d.startsWith('964')) d = '964' + d;
    return d;
  },

  // Pull clinic name + WhatsApp numbers configured in the main app (same origin)
  _mergeMainConfig() {
    try {
      const raw = localStorage.getItem('mukhtasar_v1');
      if (!raw) return;
      const m = (JSON.parse(raw) || {}).meta || {};
      const c = this.data.clinic;
      if (m.clinicName) c.name = m.clinicName;
      if (m.clinicNameEn) c.nameEn = m.clinicNameEn;
      if (m.clinicAddress) c.location = m.clinicAddress;
      const p = m.portal || {};
      if (p.clinicWa) c.whatsapp = p.clinicWa;
      if (p.doctorWa) c.doctorWhatsapp = p.doctorWa;
      if (p.mapsUrl) c.mapsUrl = p.mapsUrl;
      if (p.hours) c.hours = p.hours;
      c.bookingTo = p.bookingTo || 'clinic';
      // Reflect clinic name in the page brand
      document.querySelectorAll('.ptr-brand-ar, .ptr-footer-name').forEach(el => { if (c.name) el.textContent = c.name; });
      document.querySelectorAll('.ptr-footer-loc').forEach(el => { if (c.location) el.textContent = c.location; });
    } catch (e) { /* portal still works with its own defaults */ }
  },

  // Which number receives bookings/inquiries
  _bookingWa() {
    const c = this.data.clinic;
    return (c.bookingTo === 'doctor' && c.doctorWhatsapp) ? c.doctorWhatsapp : c.whatsapp;
  },

  // ─── الخدمات ───────────────────────────────────────
  _renderServices() {
    const grid = document.getElementById('ptr-services-grid');
    if (!grid) return;
    const services = this.data.services || [];
    if (!services.length) {
      grid.innerHTML = '<div class="ptr-empty">لا توجد خدمات حالياً</div>';
      return;
    }
    grid.innerHTML = services.map(s => `
      <div class="ptr-service-card ${s.featured ? 'featured' : ''}">
        ${s.featured ? '<div class="ptr-featured-badge">⭐ مميز</div>' : ''}
        <div class="ptr-service-icon">${this._esc(s.icon || '🦷')}</div>
        <h3 class="ptr-service-title">${this._esc(s.title)}</h3>
        <p class="ptr-service-desc">${this._esc(s.description)}</p>
        <button class="ptr-service-cta" onclick="Portal.bookService('${this._esc(s.title)}')">
          احجز ←
        </button>
      </div>
    `).join('');
  },

  bookService(serviceName) {
    const select = document.getElementById('bk-service');
    if (select) {
      // Find or add option
      let exists = false;
      for (let i = 0; i < select.options.length; i++) {
        if (select.options[i].value === serviceName) {
          select.selectedIndex = i;
          exists = true;
          break;
        }
      }
      if (!exists) {
        const opt = new Option(serviceName, serviceName, true, true);
        select.add(opt);
      }
    }
    // Scroll to booking form
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  // ─── العروض ─────────────────────────────────────────
  _renderOffers() {
    const grid = document.getElementById('ptr-offers-grid');
    if (!grid) return;
    const offers = this.data.offers || [];
    if (!offers.length) {
      grid.innerHTML = '<div class="ptr-empty">لا توجد عروض حالياً</div>';
      return;
    }
    grid.innerHTML = offers.map(o => {
      const saving = (o.oldPrice && o.newPrice) ? (o.oldPrice - o.newPrice) : 0;
      const pct = (o.oldPrice && saving) ? Math.round((saving / o.oldPrice) * 100) : 0;
      return `
        <div class="ptr-offer-card ${o.featured ? 'featured' : ''}">
          ${pct > 0 ? `<div class="ptr-offer-discount">${pct}%-</div>` : ''}
          <div class="ptr-offer-icon">${this._esc(o.icon || '🎁')}</div>
          <h3 class="ptr-offer-title">${this._esc(o.title)}</h3>
          <p class="ptr-offer-desc">${this._esc(o.description)}</p>
          <div class="ptr-offer-prices">
            ${o.oldPrice ? `<span class="ptr-offer-old">${(+o.oldPrice).toLocaleString('ar-IQ')}</span>` : ''}
            <span class="ptr-offer-new">${(+o.newPrice).toLocaleString('ar-IQ')} <small>د.ع</small></span>
          </div>
          ${o.validUntil ? `<div class="ptr-offer-valid">📅 ساري حتى: ${this._esc(o.validUntil)}</div>` : ''}
          <button class="ptr-offer-cta" onclick="Portal.bookOffer('${this._esc(o.title)}', ${+o.newPrice || 0})">
            احجز هذا العرض
          </button>
        </div>
      `;
    }).join('');
  },

  bookOffer(offerTitle, price) {
    const msg = `مرحباً 👋\nأرغب بالاستفادة من العرض التالي:\n\n*${offerTitle}*\nالسعر: ${price.toLocaleString('ar-IQ')} د.ع\n\nأرجو التواصل معي لتأكيد الحجز.`;
    const url = this._waLink(this.data.clinic.whatsapp, msg);
    window.open(url, '_blank');
  },

  // ─── المقالات ───────────────────────────────────────
  _renderArticles() {
    const grid = document.getElementById('ptr-articles-grid');
    if (!grid) return;
    const articles = this.data.articles || [];
    if (!articles.length) {
      grid.innerHTML = '<div class="ptr-empty">لا توجد مقالات حالياً</div>';
      return;
    }
    grid.innerHTML = articles.map(a => `
      <article class="ptr-article-card" onclick="Portal.openArticle('${a.id}')">
        <div class="ptr-article-icon">📄</div>
        <div class="ptr-article-body">
          ${a.category ? `<span class="ptr-article-cat">${this._esc(a.category)}</span>` : ''}
          <h3 class="ptr-article-title">${this._esc(a.title)}</h3>
          <p class="ptr-article-excerpt">${this._esc(a.excerpt)}</p>
          <span class="ptr-article-more">اقرأ المزيد ←</span>
        </div>
      </article>
    `).join('');
  },

  openArticle(id) {
    const article = (this.data.articles || []).find(a => a.id === id);
    if (!article) return;
    const html = `
      <div class="ptr-modal-overlay" onclick="if(event.target===this) Portal.closeModal()">
        <div class="ptr-modal">
          <button class="ptr-modal-close" onclick="Portal.closeModal()">✕</button>
          ${article.category ? `<span class="ptr-article-cat">${this._esc(article.category)}</span>` : ''}
          <h2>${this._esc(article.title)}</h2>
          <div class="ptr-article-body-full">${this._esc(article.body || article.excerpt).replace(/\n/g, '<br>')}</div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.id = 'ptr-modal-host';
    div.innerHTML = html;
    document.body.appendChild(div);
    document.body.style.overflow = 'hidden';
  },

  closeModal() {
    const host = document.getElementById('ptr-modal-host');
    if (host) host.remove();
    document.body.style.overflow = '';
  },

  // ─── الفيديوهات ─────────────────────────────────────
  _renderVideos() {
    const grid = document.getElementById('ptr-videos-grid');
    if (!grid) return;
    const videos = this.data.videos || [];
    if (!videos.length) {
      grid.innerHTML = '<div class="ptr-empty">لا توجد فيديوهات حالياً</div>';
      return;
    }
    grid.innerHTML = videos.map(v => `
      <div class="ptr-video-card" onclick="Portal.openVideo('${v.youtubeId}', '${this._esc(v.title)}')">
        <div class="ptr-video-thumb">
          <img src="https://img.youtube.com/vi/${this._esc(v.youtubeId)}/hqdefault.jpg" alt="${this._esc(v.title)}" loading="lazy" />
          <div class="ptr-video-play">▶</div>
          ${v.duration ? `<span class="ptr-video-dur">${this._esc(v.duration)}</span>` : ''}
        </div>
        <h4 class="ptr-video-title">${this._esc(v.title)}</h4>
      </div>
    `).join('');
  },

  openVideo(ytId, title) {
    const html = `
      <div class="ptr-modal-overlay" onclick="if(event.target===this) Portal.closeModal()">
        <div class="ptr-modal ptr-modal-video">
          <button class="ptr-modal-close" onclick="Portal.closeModal()">✕</button>
          <h3 style="margin-bottom:12px">${this._esc(title)}</h3>
          <div class="ptr-video-iframe-wrap">
            <iframe src="https://www.youtube.com/embed/${this._esc(ytId)}?autoplay=1"
                    frameborder="0"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowfullscreen></iframe>
          </div>
        </div>
      </div>
    `;
    const div = document.createElement('div');
    div.id = 'ptr-modal-host';
    div.innerHTML = html;
    document.body.appendChild(div);
    document.body.style.overflow = 'hidden';
  },

  // ─── بانر صيدلية الوارف ──────────────────────────────
  _renderPharmacyBanner() {
    const slot = document.getElementById('ptr-pharmacy-slot');
    if (!slot) return;
    const ph = this.data.pharmacyBanner;
    if (!ph || !ph.enabled) {
      slot.innerHTML = '';
      return;
    }
    slot.innerHTML = `
      <a href="${this._esc(ph.url || '#')}" target="_blank" class="ptr-pharmacy-banner">
        <div class="ptr-pharmacy-icon">💊</div>
        <div class="ptr-pharmacy-content">
          <div class="ptr-pharmacy-name">${this._esc(ph.name)}</div>
          <div class="ptr-pharmacy-tag">${this._esc(ph.tagline)}</div>
          <div class="ptr-pharmacy-feature">${this._esc(ph.feature)}</div>
        </div>
        <div class="ptr-pharmacy-arrow">←</div>
      </a>
    `;
  },

  // ─── تطبيقات صديقة ──────────────────────────────────
  _renderFriendApps() {
    const grid = document.getElementById('ptr-friends-grid');
    if (!grid) return;
    const apps = this.data.friendApps || [];
    if (!apps.length) {
      grid.innerHTML = '<div class="ptr-empty">لا توجد تطبيقات</div>';
      return;
    }
    grid.innerHTML = apps.map(a => `
      <a href="${this._esc(a.url)}" target="_blank" class="ptr-friend-card">
        <div class="ptr-friend-icon">${this._esc(a.icon)}</div>
        <h4>${this._esc(a.name)}</h4>
        <p>${this._esc(a.description)}</p>
        <span class="ptr-friend-arrow">افتح ←</span>
      </a>
    `).join('');
  },

  // ─── نموذج الحجز ────────────────────────────────────
  _populateBookingServices() {
    const select = document.getElementById('bk-service');
    if (!select) return;
    const services = this.data.services || [];
    services.forEach(s => {
      const opt = new Option(s.title, s.title);
      select.add(opt);
    });
  },

  _bindForms() {
    // Booking
    const bkBtn = document.getElementById('bk-submit');
    if (bkBtn) {
      bkBtn.addEventListener('click', () => this.submitBooking());
    }
    // Consultation
    const cnBtn = document.getElementById('cn-submit');
    if (cnBtn) {
      cnBtn.addEventListener('click', () => this.submitConsultation());
    }
  },

  submitBooking() {
    const name = document.getElementById('bk-name')?.value.trim();
    const phone = document.getElementById('bk-phone')?.value.trim();
    const service = document.getElementById('bk-service')?.value;
    const date = document.getElementById('bk-date')?.value;
    const time = document.getElementById('bk-time')?.value;
    const notes = document.getElementById('bk-notes')?.value.trim();

    if (!name || !phone || !service) {
      this._toast('يرجى إكمال الاسم، الهاتف، ونوع الخدمة', 'error');
      return;
    }
    if (!/^\+?\d{10,15}$/.test(phone.replace(/\s/g, ''))) {
      this._toast('رقم الهاتف غير صحيح', 'error');
      return;
    }

    const msg = `🦷 *طلب حجز موعد جديد*\n\n` +
      `👤 الاسم: ${name}\n` +
      `📱 الهاتف: ${phone}\n` +
      `💼 الخدمة: ${service}\n` +
      (date ? `📅 التاريخ: ${date}\n` : '') +
      (time ? `🕐 الوقت المفضّل: ${time}\n` : '') +
      (notes ? `📝 ملاحظات: ${notes}\n` : '') +
      `\nأرجو التواصل لتأكيد الحجز. شكراً 🙏`;

    const url = this._waLink(this._bookingWa(), msg);
    window.open(url, '_blank');
    this._toast('سيتم تحويلك إلى واتساب لإرسال الطلب', 'success');
  },

  submitConsultation() {
    const name = document.getElementById('cn-name')?.value.trim();
    const phone = document.getElementById('cn-phone')?.value.trim();
    const question = document.getElementById('cn-question')?.value.trim();

    if (!name || !phone || !question) {
      this._toast('يرجى إكمال جميع الحقول', 'error');
      return;
    }
    if (!/^\+?\d{10,15}$/.test(phone.replace(/\s/g, ''))) {
      this._toast('رقم الهاتف غير صحيح', 'error');
      return;
    }
    if (question.length < 10) {
      this._toast('يرجى كتابة سؤال أكثر تفصيلاً', 'error');
      return;
    }

    const msg = `💬 *استشارة طبية جديدة*\n\n` +
      `👤 الاسم: ${name}\n` +
      `📱 الهاتف: ${phone}\n\n` +
      `❓ *السؤال:*\n${question}\n\n` +
      `أرجو التكرم بالرد. شكراً 🙏`;

    const url = this._waLink(this._bookingWa(), msg);
    window.open(url, '_blank');
    this._toast('سيتم تحويلك إلى واتساب لإرسال الاستشارة', 'success');
  },

  // ─── معلومات الاتصال ────────────────────────────────
  _setupContact() {
    const c = this.data.clinic;
    const waLink = document.getElementById('ptr-wa-link');
    const locLink = document.getElementById('ptr-loc-link');
    if (waLink) {
      waLink.href = this._waLink(c.whatsapp, 'مرحباً، أود الاستفسار عن خدماتكم');
      const lbl = waLink.querySelector('span'); if (lbl) lbl.textContent = 'واتساب العيادة';
    }
    if (locLink) locLink.href = c.mapsUrl || '#';
    // Add a direct doctor WhatsApp link when configured
    if (c.doctorWhatsapp && waLink && !document.getElementById('ptr-doc-link')) {
      const docLink = document.createElement('a');
      docLink.id = 'ptr-doc-link';
      docLink.className = 'ptr-contact-link ptr-wa';
      docLink.href = this._waLink(c.doctorWhatsapp, 'مرحباً دكتور، أود الاستفسار');
      docLink.target = '_blank';
      docLink.innerHTML = '<span style="font-size:20px">👨‍⚕️</span><span>واتساب الطبيب</span>';
      waLink.parentNode.appendChild(docLink);
    }
  },

  // ─── Animations ─────────────────────────────────────
  _setupScrollAnimations() {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('ptr-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.ptr-section, .ptr-service-card, .ptr-offer-card, .ptr-article-card, .ptr-video-card, .ptr-friend-card').forEach(el => {
      el.classList.add('ptr-fade-in');
      observer.observe(el);
    });
  },

  // ─── Toast ──────────────────────────────────────────
  _toast(msg, type) {
    const existing = document.querySelector('.ptr-toast');
    if (existing) existing.remove();
    const t = document.createElement('div');
    t.className = `ptr-toast ptr-toast-${type || 'info'}`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => t.remove(), 300);
    }, 3500);
  }
};

// ════════════════════════════════════════════════════════════════
// BOOT
// ════════════════════════════════════════════════════════════════
window.Portal = Portal;
document.addEventListener('DOMContentLoaded', () => Portal.init());

// PWA service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err => console.warn('SW registration failed:', err));
  });
}
