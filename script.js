(function () {
  const cfg = window.MUHSHER_CONFIG || {};
  const SEASON_TOGGLES = cfg.SEASON_TOGGLES || {
    feb23: false,
    mar8: false,
    birthday: false
  };
  const rawPhone = cfg.WHATSAPP_PHONE || '992941010501';
  const WHATSAPP_PHONE = String(rawPhone).replace(/\D/g, '') || '992941010501';
  const TELEGRAM_USERNAME = cfg.TELEGRAM_USERNAME || 'muhsher_tj';
  const I18N = cfg.I18N || {};
  const GENDER_LABELS = cfg.GENDER_LABELS || {};

  let currentLang = cfg.DEFAULT_LANG === 'ru' ? 'ru' : 'tj';

  function t(key) {
    const dict = I18N[currentLang] || I18N.tj || I18N.ru || {};
    return dict[key] || '';
  }

  function getGenderText(genderCode) {
    const normalized = ['male', 'female', 'all'].includes(genderCode) ? genderCode : 'all';
    const map = GENDER_LABELS[currentLang] || GENDER_LABELS.tj || GENDER_LABELS.ru || {};
    return map[normalized] || normalized;
  }

  function updateOrderLinks() {
    document.querySelectorAll('.card').forEach((card) => {
      const code = card.getAttribute('data-code') || '';
      const title = card.getAttribute('data-title') || '';
      const price = card.getAttribute('data-price') || '';
      const genderAttr = card.getAttribute('data-gender') || 'all';
      const genderText = getGenderText(genderAttr);

      const codeEl = card.querySelector('.code');
      if (codeEl && code) {
        codeEl.textContent = t('codePrefix') + ' ' + code;
      }

      const parts = [t('orderPrefix') + ' ' + title];
      if (code) {
        parts.push('(' + t('orderCodeLabel') + ': ' + code);
      }
      if (price) {
        parts.push((code ? ', ' : '(') + t('orderPriceLabel') + ': ' + price);
      }
      if (code || price) {
        parts.push(')');
      }
      if (genderAttr !== 'all') {
        parts.push('— ' + t('orderGenderLabel') + ': ' + genderText + '.');
      } else {
        parts.push('.');
      }

      const message = parts.join(' ').replace(/\s+\(/g, ' (').replace(/\s+\)/g, ')').replace(/\s+\./g, '.');
      const encoded = encodeURIComponent(message);

      const waLink = card.querySelector('.btn-whatsapp');
      const tgLink = card.querySelector('.btn-telegram');

      if (waLink) {
        waLink.href = 'https://wa.me/' + WHATSAPP_PHONE + '?text=' + encoded;
      }
      if (tgLink) {
        tgLink.href = 'https://t.me/' + TELEGRAM_USERNAME + '?text=' + encoded;
      }
    });
  }

  function applyLanguage(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'tj';
    document.documentElement.lang = currentLang;
    document.title = t('pageTitle') || document.title;

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === currentLang);
    });

    const brandSub = document.querySelector('.brand-sub');
    if (brandSub && t('brandSub')) brandSub.textContent = t('brandSub');

    const filterMap = {
      all: 'filterAll',
      fragrances: 'filterFragrances',
      care: 'filterCare',
      combos: 'filterCombos'
    };
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const key = filterMap[btn.getAttribute('data-filter')];
      if (key && t(key)) btn.textContent = t(key);
    });

    const genderMap = {
      all: 'genderAll',
      male: 'genderMale',
      female: 'genderFemale'
    };
    document.querySelectorAll('.gender-btn').forEach((btn) => {
      const key = genderMap[btn.getAttribute('data-gender')];
      if (key && t(key)) btn.textContent = t(key);
    });

    const seasonalLabel = document.querySelector('.seasonal-label');
    if (seasonalLabel && t('seasonalLabel')) seasonalLabel.textContent = t('seasonalLabel');

    const occasionMap = {
      all: 'occasionAll',
      feb23: 'occasionFeb23',
      mar8: 'occasionMar8',
      birthday: 'occasionBirthday'
    };
    document.querySelectorAll('.occasion-btn').forEach((btn) => {
      const key = occasionMap[btn.getAttribute('data-occasion')];
      if (key && t(key)) btn.textContent = t(key);
    });

    const sectionMap = {
      fragrances: 'sectionFragrances',
      care: 'sectionCare',
      combos: 'sectionCombos'
    };
    document.querySelectorAll('.section[data-category]').forEach((sec) => {
      const key = sectionMap[sec.getAttribute('data-category')];
      const heading = sec.querySelector('.section-title');
      if (heading && key && t(key)) heading.textContent = t(key);
    });

    document.querySelectorAll('.photo-box').forEach((box) => {
      const badge = box.querySelector('.photo-badge');
      const rawGallery = box.getAttribute('data-gallery') || '';
      const count = rawGallery.split(',').map((s) => s.trim()).filter(Boolean).length;
      if (badge) {
        badge.textContent = count > 1 ? '1 / ' + count : t('zoomBadge');
      }
    });

    updateOrderLinks();
  }

  const headerEl = document.querySelector('.header');
  if (headerEl && !document.querySelector('.lang-switcher')) {
    const switcher = document.createElement('div');
    switcher.className = 'lang-switcher';
    switcher.setAttribute('aria-label', 'Выбор языка / Интихоби забон');
    switcher.innerHTML =
      '<button class="lang-btn" type="button" data-lang="tj">TJ</button>' +
      '<button class="lang-btn" type="button" data-lang="ru">RU</button>';
    headerEl.appendChild(switcher);

    switcher.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLanguage(btn.getAttribute('data-lang'));
      });
    });
  }

  const seasonalBar = document.getElementById('seasonalBar');
  const occasionButtons = document.querySelectorAll('.occasion-btn');
  let anySeasonEnabled = false;

  occasionButtons.forEach((btn) => {
    const key = btn.getAttribute('data-season-key');
    if (!key) return;
    if (SEASON_TOGGLES[key]) {
      btn.classList.add('enabled');
      anySeasonEnabled = true;
    }
  });

  if (anySeasonEnabled && seasonalBar) {
    seasonalBar.classList.add('has-active');
    const allOccasionBtn = seasonalBar.querySelector('[data-occasion="all"]');
    if (allOccasionBtn) {
      allOccasionBtn.classList.add('enabled');
    }
  }

  const filterButtons = document.querySelectorAll('.filter-btn');
  const genderButtons = document.querySelectorAll('.gender-btn');
  const sections = document.querySelectorAll('.section[data-category]');
  const cards = document.querySelectorAll('.card');

  let activeCategory = 'all';
  let activeGender = 'all';
  let activeOccasion = 'all';

  function applyFilters() {
    sections.forEach((sec) => {
      const cat = sec.getAttribute('data-category');
      const matchesCategory = activeCategory === 'all' || cat === activeCategory;
      sec.classList.toggle('hidden', !matchesCategory);
    });

    cards.forEach((card) => {
      const gender = card.getAttribute('data-gender') || 'all';
      const occasion = card.getAttribute('data-occasion') || 'all';

      const matchesGender =
        activeGender === 'all' || gender === activeGender || gender === 'all';

      const matchesOccasion =
        !anySeasonEnabled ||
        activeOccasion === 'all' ||
        occasion === activeOccasion ||
        occasion === 'all';

      card.classList.toggle('hidden', !(matchesGender && matchesOccasion));
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilters();
    });
  });

  genderButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGender = btn.getAttribute('data-gender');
      genderButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilters();
    });
  });

  occasionButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeOccasion = btn.getAttribute('data-occasion');
      occasionButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilters();
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxStage = document.getElementById('lightboxStage');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxDots = document.getElementById('lightboxDots');

  let images = [];
  let currentIndex = 0;
  let touchStartX = 0;

  function renderSlide() {
    if (!images.length) return;
    lightboxImg.src = images[currentIndex];
    const hasMultiple = images.length > 1;
    lightboxPrev.classList.toggle('visible', hasMultiple);
    lightboxNext.classList.toggle('visible', hasMultiple);
    lightboxDots.innerHTML = '';

    if (hasMultiple) {
      images.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'lightbox-dot' + (idx === currentIndex ? ' active' : '');
        dot.setAttribute('aria-label', t('photoAria') + ' ' + (idx + 1));
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          currentIndex = idx;
          renderSlide();
        });
        lightboxDots.appendChild(dot);
      });
    }
  }

  function openLightbox(galleryList, captionText) {
    images = galleryList;
    currentIndex = 0;
    lightboxCaption.textContent = captionText || '';
    renderSlide();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
  }

  function showNext() {
    if (images.length < 2) return;
    currentIndex = (currentIndex + 1) % images.length;
    renderSlide();
  }

  function showPrev() {
    if (images.length < 2) return;
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    renderSlide();
  }

  document.querySelectorAll('.photo-box').forEach((box) => {
    const rawGallery = box.getAttribute('data-gallery') || '';
    const list = rawGallery
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const imgEl = box.querySelector('img');
    const galleryList = list.length ? list : (imgEl ? [imgEl.getAttribute('src')] : []);

    box.addEventListener('click', () => {
      const caption = box.getAttribute('data-caption') || (imgEl ? imgEl.alt : '');
      openLightbox(galleryList, caption);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    showPrev();
  });
  lightboxNext.addEventListener('click', (e) => {
    e.stopPropagation();
    showNext();
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft') showPrev();
  });

  lightboxStage.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
    }
  }, { passive: true });

  lightboxStage.addEventListener('touchend', (e) => {
    if (!e.changedTouches.length) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) showNext();
      else showPrev();
    }
  }, { passive: true });

  applyLanguage(currentLang);
})();