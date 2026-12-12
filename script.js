(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /* 1. Sticky Header Separation & Top Scroll Progress */
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  const glow1 = document.getElementById('glow1');
  const glow2 = document.getElementById('glow2');
  const glow3 = document.getElementById('glow3');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let scrollTicking = false;
  function updateOnScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 24);
    if (progressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.width = Math.min(100, (y / maxScroll) * 100) + '%';
    }
    if (!reducedMotion) {
      if (glow1) glow1.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0)';
      if (glow2) glow2.style.transform = 'translate3d(0,' + (-y * 0.08).toFixed(1) + 'px,0)';
      if (glow3) glow3.style.transform = 'translate3d(0,' + (y * 0.05).toFixed(1) + 'px,0)';
    }
    scrollTicking = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateOnScroll);
      scrollTicking = true;
    }
  }, { passive: true });
  updateOnScroll();

  /* 2. Mobile Slide-Over Drawer */
  const menuBtn = document.getElementById('menuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');

  function setDrawer(open) {
    if (!menuBtn || !mobileDrawer || !drawerBackdrop) return;
    menuBtn.classList.toggle('active', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('open', open);
    drawerBackdrop.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuBtn && menuBtn.addEventListener('click', () => {
    setDrawer(!mobileDrawer.classList.contains('open'));
  });
  drawerBackdrop && drawerBackdrop.addEventListener('click', () => setDrawer(false));
  mobileDrawer && mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawer(false));
  });

  /* 3. Active Section Scrollspy (Top Nav + Right Dots + Mobile Drawer) */
  const sectionIds = ['home', 'research', 'projects', 'experience', 'presentations', 'education', 'skills', 'contact'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const dots = Array.from(document.querySelectorAll('.s-dot'));

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = document.getElementById(dot.dataset.target);
      if (target) target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  function setActive(id) {
    navLinks.forEach((a) => a.classList.toggle('active', a.dataset.nav === id));
    dots.forEach((d) => d.classList.toggle('active', d.dataset.target === id));
  }

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) setActive(visible[0].target.id);
    }, { rootMargin: '-22% 0px -62% 0px', threshold: 0 });
    sections.forEach((sec) => spy.observe(sec));
  }

  /* 4. Smooth Scroll Reveal & Skill Bar Fill */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    reveals.forEach((el) => revealObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  const bars = Array.from(document.querySelectorAll('.bar-fill'));
  bars.forEach((b) => {
    b.style.width = (b.dataset.width || '80') + '%';
  });
  const skillsSec = document.getElementById('skills');
  if ('IntersectionObserver' in window && skillsSec && !reducedMotion) {
    const barObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        bars.forEach((b) => b.classList.add('go'));
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.18 });
    barObs.observe(skillsSec);
  } else {
    bars.forEach((b) => b.classList.add('go'));
  }

  /* 5. Publications Segmented Filter */
  const filterTabs = Array.from(document.querySelectorAll('[data-pub-filter]'));
  const pubCards = Array.from(document.querySelectorAll('#pubList .pub-card'));
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.pubFilter;
      filterTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      pubCards.forEach((card) => {
        const match = key === 'all' || card.dataset.status === key;
        card.hidden = !match;
        if (match) card.classList.add('visible');
      });
    });
  });

  /* 6. Fullscreen Photo & Certificate Lightbox */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');
  const lbPdf = document.getElementById('lbPdf');
  const lbClose = document.getElementById('lbClose');
  let lastTrigger = null;

  function openLightbox(trigger) {
    if (!lightbox || !lbImg) return;
    lastTrigger = trigger;
    lbImg.src = trigger.dataset.lbSrc || '';
    lbImg.alt = trigger.dataset.lbTitle || 'Preview';
    if (lbTitle) lbTitle.textContent = trigger.dataset.lbTitle || '';
    if (lbDesc) lbDesc.textContent = trigger.dataset.lbDesc || '';
    if (lbPdf) {
      if (trigger.dataset.lbPdf) {
        lbPdf.href = trigger.dataset.lbPdf;
        lbPdf.hidden = false;
      } else {
        lbPdf.hidden = true;
      }
    }
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose && lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll('[data-lb-src]').forEach((el) => {
    el.addEventListener('click', () => openLightbox(el));
  });
  lbClose && lbClose.addEventListener('click', closeLightbox);
  lightbox && lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) closeLightbox();
      else if (mobileDrawer && mobileDrawer.classList.contains('open')) setDrawer(false);
    }
  });

  /* 7. One-Click Email Copy Helper */
  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const text = copyBtn.dataset.copy || '';
      if (navigator.clipboard && text) {
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.textContent = 'Copied';
          setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1800);
        }).catch(() => {});
      }
    });
  }
})();
