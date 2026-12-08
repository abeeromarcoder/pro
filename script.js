/**
 * عبير عمر | مصممة تجربة وواجهة المستخدم UI/UX
 * Hardware-Accelerated 3-Layer Parallax & 115vh Portal Transition Engine
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileMotionQuery = window.matchMedia('(max-width: 768px)');

  // --- DOM REFERENCES ---
  const hudHeader = document.getElementById('hudHeader');
  const hudNav = document.getElementById('hudNav');
  const navIndicator = document.getElementById('navIndicator');
  const navLinks = Array.from(document.querySelectorAll('.hud-nav .nav-link'));
  const drawerLinks = Array.from(document.querySelectorAll('.drawer-link'));

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');

  const heroTrack = document.getElementById('hero');
  const layerBg = document.getElementById('layerBg');
  const bgImg = document.getElementById('bgImg');
  const layerPortal = document.getElementById('layerPortal');
  const portalScaler = document.getElementById('portalScaler');
  const layerWoman = document.getElementById('layerWoman');
  const womanScaler = document.getElementById('womanScaler');
  const portalLightCurtain = document.getElementById('portalLightCurtain');
  const heroForeground = document.getElementById('heroForeground');
  const skipPortalBtn = document.getElementById('skipPortalBtn');
  const scrollIndicator = document.getElementById('scrollIndicator');
  const cosmicCanvas = document.getElementById('cosmicCanvas');

  const aboutSection = document.getElementById('about');
  const aboutBgLayer = document.getElementById('aboutBgLayer');
  const aboutLayerKeyboard = document.getElementById('aboutLayerKeyboard');
  const aboutLayerWoman = document.getElementById('aboutLayerWoman');

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;

  // --- 1. SLIDING CYAN UNDERLINE INDICATOR ---
  let activeSectionId = 'hero';

  function moveIndicatorTo(linkEl) {
    if (!navIndicator || !linkEl || !hudNav) return;
    const width = linkEl.offsetWidth;
    const left = linkEl.offsetLeft;
    if (width === 0) return;
    navIndicator.style.width = `${width}px`;
    navIndicator.style.transform = `translate3d(${left}px, 0, 0)`;
    navIndicator.classList.add('visible');
  }

  function setActiveNav(sectionId) {
    activeSectionId = sectionId;
    let activeEl = null;

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-section') === sectionId;
      link.classList.toggle('active', isMatch);
      if (isMatch) activeEl = link;
    });

    drawerLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-section') === sectionId);
    });

    if (activeEl) moveIndicatorTo(activeEl);
  }

  function initNavIndicator() {
    navLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => moveIndicatorTo(link));
    });

    if (hudNav) {
      hudNav.addEventListener('mouseleave', () => {
        const currentActive = navLinks.find((l) => l.getAttribute('data-section') === activeSectionId);
        if (currentActive) moveIndicatorTo(currentActive);
      });
    }

    window.addEventListener('resize', () => {
      const currentActive = navLinks.find((l) => l.getAttribute('data-section') === activeSectionId);
      if (currentActive) moveIndicatorTo(currentActive);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => setActiveNav(activeSectionId));
    }
    setActiveNav(activeSectionId);
  }

  // --- 2. SMOOTH CUSTOM ANCHOR & PORTAL-GLIDE SCROLLING ---
  let scrollAnimFrame = null;

  function animateScrollTo(targetY, duration = 850) {
    if (scrollAnimFrame) cancelAnimationFrame(scrollAnimFrame);

    if (prefersReducedMotion) {
      window.scrollTo({ left: 0, top: targetY, behavior: 'instant' });
      return;
    }

    const startY = window.scrollY;
    const delta = targetY - startY;
    if (Math.abs(delta) < 2) return;

    const startTime = performance.now();

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(now) {
      const elapsed = now - startTime;
      const progress = clamp(elapsed / duration, 0, 1);
      const eased = easeInOutCubic(progress);
      window.scrollTo({ left: 0, top: startY + delta * eased, behavior: 'instant' });

      if (progress < 1) {
        scrollAnimFrame = requestAnimationFrame(step);
      } else {
        scrollAnimFrame = null;
      }
    }

    scrollAnimFrame = requestAnimationFrame(step);
  }

  // Cancel programmatic scroll immediately if user manually wheels or touches
  ['wheel', 'touchstart'].forEach((evt) => {
    window.addEventListener(
      evt,
      () => {
        if (scrollAnimFrame) {
          cancelAnimationFrame(scrollAnimFrame);
          scrollAnimFrame = null;
        }
      },
      { passive: true }
    );
  });

  function scrollToSection(sectionId) {
    if (sectionId === 'hero') {
      setActiveNav('hero');
      animateScrollTo(0, 800);
      return;
    }

    const targetEl = document.getElementById(sectionId);
    if (!targetEl) return;

    setActiveNav(sectionId);
    const targetTop = targetEl.getBoundingClientRect().top + window.scrollY;
    // Snappy glide past the 115vh portal transition directly into the section
    animateScrollTo(Math.max(0, targetTop), 900);
  }

  function initSmoothNavigation() {
    const allAnchorLinks = document.querySelectorAll('a[href^="#"]');
    allAnchorLinks.forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const id = href.slice(1);
        if (document.getElementById(id)) {
          e.preventDefault();
          closeMobileDrawer();
          scrollToSection(id);
        }
      });
    });

    if (scrollIndicator) {
      scrollIndicator.addEventListener('click', () => scrollToSection('about'));
    }

    const backTopBtn = document.getElementById('backTopBtn');
    if (backTopBtn) {
      backTopBtn.addEventListener('click', () => scrollToSection('hero'));
    }
  }

  // --- 3. MOBILE RTL DRAWER ---
  function openMobileDrawer() {
    if (!mobileDrawer || !drawerBackdrop || !mobileMenuBtn) return;
    mobileDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (!mobileDrawer || !drawerBackdrop || !mobileMenuBtn) return;
    mobileDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function initMobileDrawer() {
    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMobileDrawer);
    if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeMobileDrawer);
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeMobileDrawer);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileDrawer();
    });
  }

  // --- 5. HARDWARE-ACCELERATED 3-LAYER SCROLL PARALLAX & PORTAL TRANSITION ---
  const scrollState = {
    targetP: 0,
    currentP: 0,
    mouseX: 0,
    mouseY: 0,
    targetMouseX: 0,
    targetMouseY: 0,
    pointerX: 0,
    pointerY: 0,
    hasPointer: false,
    womanMouseX: 0,
    womanMouseY: 0
  };

  function updateHeaderTheme(rect = null) {
    if (!hudHeader || !aboutSection) return;
    const headerH = hudHeader.offsetHeight || 70;
    const aboutRect = rect || aboutSection.getBoundingClientRect();
    // Switch header to light frosted glass when the top bar sits over the light About Me section
    const isOverAbout = aboutRect.top <= headerH * 0.65 && aboutRect.bottom > headerH * 0.85;
    hudHeader.classList.toggle('light-theme', isOverAbout);
  }

  function updateScrollTarget(updateTheme = true) {
    if (!heroTrack) return;
    const travel = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
    scrollState.targetP = clamp(window.scrollY / travel, 0, 1);

    if (hudHeader) {
      hudHeader.classList.toggle('scrolled', window.scrollY > 24);
    }
    if (updateTheme) updateHeaderTheme();
  }

  let mobileHeroFrame = null;
  let desktopParallaxRunning = false;

  function renderMobileHeroFrame() {
    const p = scrollState.targetP;
    scrollState.currentP = p;

    if (portalScaler) {
      const zoomCurve = Math.pow(p, 1.35);
      const portalScale = 1 + zoomCurve * 2.1;
      const portalY = p * 18;
      const portalOpacity = p > 0.78 ? clamp(1 - ((p - 0.78) / 0.22) * 0.55, 0.45, 1) : 1;
      portalScaler.style.transform = `translate3d(0, ${portalY}px, 0) scale(${portalScale})`;
      portalScaler.style.opacity = portalOpacity.toFixed(3);
    }

    if (womanScaler) {
      const walkProgress = clamp(p / 0.55, 0, 1);
      const walkEase = 1 - Math.pow(1 - walkProgress, 2);
      const womanOpacity = clamp(1 - Math.pow(walkProgress, 1.25), 0, 1);
      womanScaler.style.transform = `translate3d(0, ${-walkEase * 22}px, 0) scale(${1 - walkEase * 0.12})`;
      womanScaler.style.opacity = womanOpacity.toFixed(3);
    }

    if (heroForeground) {
      const textProgress = clamp(p / 0.28, 0, 1);
      const textOpacity = clamp(1 - textProgress, 0, 1);
      heroForeground.style.transform = `translate3d(-50%, ${textProgress * 22}px, 0)`;
      heroForeground.style.opacity = textOpacity.toFixed(3);
      heroForeground.style.pointerEvents = textOpacity > 0.1 ? 'auto' : 'none';
    }

    if (skipPortalBtn) {
      const skipOpacity = clamp(1 - clamp(p / 0.18, 0, 1), 0, 1);
      skipPortalBtn.style.opacity = skipOpacity.toFixed(3);
      skipPortalBtn.style.pointerEvents = skipOpacity > 0.1 ? 'auto' : 'none';
    }

    if (portalLightCurtain) {
      let lightOpacity = 0;
      if (p > 0.45 && p <= 0.9) {
        lightOpacity = Math.pow((p - 0.45) / 0.45, 1.35) * 0.78;
      } else if (p > 0.9) {
        lightOpacity = 0.78;
      }
      portalLightCurtain.style.opacity = lightOpacity.toFixed(3);
    }

    if (aboutSection) {
      const rect = aboutSection.getBoundingClientRect();
      updateHeaderTheme(rect);
      const vh = window.innerHeight || 900;
      const aboutProgress = clamp((vh * 0.5 - (rect.top + rect.height * 0.5)) / vh, -1, 1);

      if (aboutBgLayer) {
        aboutBgLayer.style.transform = `translate3d(0, ${aboutProgress * 18}px, 0) scale(1.04)`;
      }
      if (aboutLayerKeyboard) {
        aboutLayerKeyboard.style.transform = `translate3d(0, ${aboutProgress * -16}px, 0)`;
      }
      if (aboutLayerWoman) {
        const coordSpace = aboutLayerWoman.parentElement;
        const walkProgress = clamp((vh - rect.top) / vh, 0, 1);
        const walkX = (coordSpace ? coordSpace.clientWidth : window.innerWidth) * 0.1;
        const walkY = (coordSpace ? coordSpace.clientHeight : vh) * 0.07;
        aboutLayerWoman.style.transform = `translate3d(${(walkProgress - 1) * walkX}px, ${(walkProgress - 1) * walkY}px, 0)`;
      }
    }
  }

  function scheduleMobileHeroFrame() {
    if (mobileHeroFrame !== null) return;
    mobileHeroFrame = requestAnimationFrame(() => {
      mobileHeroFrame = null;
      updateScrollTarget(false);
      if (!prefersReducedMotion && mobileMotionQuery.matches) {
        renderMobileHeroFrame();
      } else {
        updateHeaderTheme();
      }
    });
  }

  function renderParallaxFrame() {
    if (prefersReducedMotion || mobileMotionQuery.matches) {
      desktopParallaxRunning = false;
      return;
    }

    scrollState.currentP = lerp(scrollState.currentP, scrollState.targetP, 0.16);
    if (Math.abs(scrollState.targetP - scrollState.currentP) < 0.0004) {
      scrollState.currentP = scrollState.targetP;
    }

    scrollState.mouseX = lerp(scrollState.mouseX, scrollState.targetMouseX, 0.08);
    scrollState.mouseY = lerp(scrollState.mouseY, scrollState.targetMouseY, 0.08);

    const p = scrollState.currentP;
    const mouseWeight = clamp(1 - p * 2.2, 0, 1);
    const mx = scrollState.mouseX * mouseWeight;
    const my = scrollState.mouseY * mouseWeight;

    // Layer 0: Deep cosmic background (subtle scale + depth shift)
    if (bgImg) {
      const bgScale = 1.02 + p * 0.15;
      const bgY = -p * 18;
      bgImg.style.transform = `translate3d(${-mx * 10}px, ${bgY - my * 8}px, 0) scale(${bgScale})`;
    }

    // Layer 1: Digital Portal & Side Screens (zoom smoothly into camera)
    if (portalScaler) {
      const zoomCurve = Math.pow(p, 1.35);
      const portalScale = 1 + zoomCurve * 3.85;
      const portalY = p * 24;
      const portalOpacity = p > 0.78 ? clamp(1 - ((p - 0.78) / 0.22) * 0.55, 0.45, 1) : 1;
      portalScaler.style.transform = `translate3d(${-mx * 18}px, ${portalY - my * 12}px, 0) scale(${portalScale})`;
      portalScaler.style.opacity = portalOpacity.toFixed(3);
    }

    // Layer 2: Woman Walking Figure (steps slightly forward into the portal & fades smoothly)
    if (womanScaler) {
      const wp = clamp(p / 0.55, 0, 1);
      const wpEase = 1 - Math.pow(1 - wp, 2);
      const womanY = -wpEase * 28;
      const womanScale = 1 - wpEase * 0.16;
      const womanOpacity = clamp(1 - Math.pow(wp, 1.25), 0, 1);
      womanScaler.style.transform = `translate3d(${-mx * 26}px, ${womanY - my * 14}px, 0) scale(${womanScale})`;
      womanScaler.style.opacity = womanOpacity.toFixed(3);
    }

    // Hero Typography & Scroll Indicator (fade out quickly on scroll)
    if (heroForeground) {
      const tp = clamp(p / 0.28, 0, 1);
      const textOpacity = clamp(1 - tp, 0, 1);
      const textY = tp * 22;
      heroForeground.style.transform = `translate3d(-50%, ${textY}px, 0)`;
      heroForeground.style.opacity = textOpacity.toFixed(3);
      heroForeground.style.pointerEvents = textOpacity > 0.1 ? 'auto' : 'none';
    }

    // Skip Button fades out as soon as scroll starts
    if (skipPortalBtn) {
      const sp = clamp(p / 0.18, 0, 1);
      const skipOpacity = clamp(1 - sp, 0, 1);
      skipPortalBtn.style.opacity = skipOpacity.toFixed(3);
      skipPortalBtn.style.pointerEvents = skipOpacity > 0.1 ? 'auto' : 'none';
    }

    // Soft Cyan/White Light Curtain (smooth transition into light About Me without harsh flash)
    if (portalLightCurtain) {
      let lightOpacity = 0;
      if (p > 0.45 && p <= 0.9) {
        const rise = (p - 0.45) / 0.45;
        lightOpacity = Math.pow(rise, 1.35) * 0.78;
      } else if (p > 0.9) {
        lightOpacity = 0.78;
      }
      portalLightCurtain.style.opacity = lightOpacity.toFixed(3);
    }

    // About Me 3-Layer Scroll & Mouse Parallax
    if (aboutSection) {
      const rect = aboutSection.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Normalized progress (-1 below viewport -> 0 centered -> +1 above viewport)
      const aboutProgress = clamp((vh * 0.5 - (rect.top + rect.height * 0.5)) / vh, -1, 1);
      const aboutMx = scrollState.mouseX;
      const aboutMy = scrollState.mouseY;

      // Layer 0: Subtle ice-blue base depth movement
      if (aboutBgLayer) {
        aboutBgLayer.style.transform = `translate3d(0, ${aboutProgress * 18}px, 0) scale(1.04)`;
      }

      // Layer 1: Cropped keyboard & glowing doorway
      if (aboutLayerKeyboard) {
        aboutLayerKeyboard.style.transform = `translate3d(${-aboutMx * 6}px, ${aboutProgress * -16 - aboutMy * 5}px, 0)`;
      }

      // Layer 2: Woman stepping forward/outward into the workspace
      if (aboutLayerWoman) {
        const coordSpace = aboutLayerWoman.parentElement;
        const walkProgress = clamp((vh - rect.top) / vh, 0, 1);
        const walkX = (coordSpace ? coordSpace.clientWidth : window.innerWidth) * 0.1;
        const walkY = (coordSpace ? coordSpace.clientHeight : vh) * 0.07;
        let targetMouseX = 0;
        let targetMouseY = 0;

        if (scrollState.hasPointer) {
          const womanRect = aboutLayerWoman.getBoundingClientRect();
          const dx = scrollState.pointerX - (womanRect.left + womanRect.width * 0.5);
          const dy = scrollState.pointerY - (womanRect.top + womanRect.height * 0.5);
          const radius = 220;
          const proximity = clamp(1 - Math.hypot(dx, dy) / radius, 0, 1);
          targetMouseX = clamp(dx / radius, -1, 1) * proximity * 12;
          targetMouseY = clamp(dy / radius, -0.25, 1) * proximity * 8;
        }

        scrollState.womanMouseX = lerp(scrollState.womanMouseX, targetMouseX, 0.12);
        scrollState.womanMouseY = lerp(scrollState.womanMouseY, targetMouseY, 0.12);
        aboutLayerWoman.style.transform = `translate3d(${(walkProgress - 1) * walkX + scrollState.womanMouseX}px, ${(walkProgress - 1) * walkY + scrollState.womanMouseY}px, 0)`;
      }
    }

    requestAnimationFrame(renderParallaxFrame);
  }

  function startDesktopParallax() {
    if (prefersReducedMotion || mobileMotionQuery.matches || desktopParallaxRunning) return;
    desktopParallaxRunning = true;
    requestAnimationFrame(renderParallaxFrame);
  }

  function initHeroParallax() {
    function handleScroll() {
      if (mobileMotionQuery.matches) scheduleMobileHeroFrame();
      else updateScrollTarget();
    }

    function handleResize() {
      if (mobileMotionQuery.matches) {
        scheduleMobileHeroFrame();
      } else {
        updateScrollTarget();
        startDesktopParallax();
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    window.addEventListener(
      'mousemove',
      (e) => {
        scrollState.targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
        scrollState.targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
        scrollState.pointerX = e.clientX;
        scrollState.pointerY = e.clientY;
        scrollState.hasPointer = true;
      },
      { passive: true }
    );

    updateScrollTarget();
    if (mobileMotionQuery.matches) scheduleMobileHeroFrame();
    else startDesktopParallax();
  }

  // --- 6. SUBTLE COSMIC STARDUST CANVAS ---
  function initCosmicCanvas() {
    if (!cosmicCanvas || prefersReducedMotion) return;
    const ctx = cosmicCanvas.getContext('2d');
    if (!ctx) return;

    const particles = [];
    const count = mobileMotionQuery.matches ? 18 : 58;
    let lastFrameTime = 0;

    function resize() {
      cosmicCanvas.width = window.innerWidth;
      cosmicCanvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * cosmicCanvas.width,
        y: Math.random() * cosmicCanvas.height,
        r: Math.random() * 1.35 + 0.35,
        alpha: Math.random() * 0.55 + 0.2,
        speed: Math.random() * 0.22 + 0.06
      });
    }

    function draw(timestamp) {
      if (mobileMotionQuery.matches && timestamp - lastFrameTime < 1000 / 30) {
        requestAnimationFrame(draw);
        return;
      }
      lastFrameTime = timestamp;

      ctx.clearRect(0, 0, cosmicCanvas.width, cosmicCanvas.height);
      const cx = cosmicCanvas.width * 0.5;
      const cy = cosmicCanvas.height * 0.45;
      const boost = 1 + scrollState.currentP * 5.5;

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const dx = pt.x - cx;
        const dy = pt.y - cy;
        const dist = Math.hypot(dx, dy) || 1;

        pt.x += (dx / dist) * pt.speed * boost;
        pt.y += (dy / dist) * pt.speed * boost;

        if (pt.x < 0 || pt.x > cosmicCanvas.width || pt.y < 0 || pt.y > cosmicCanvas.height) {
          pt.x = cx + (Math.random() - 0.5) * 220;
          pt.y = cy + (Math.random() - 0.5) * 220;
        }

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 230, 253, ${pt.alpha})`;
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  // --- 7. SECTION SCROLL SPY & REVEAL OBSERVER ---
  function initSectionObservers() {
    const sections = ['hero', 'about', 'work', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    function updateSpyOnScroll() {
      if (scrollAnimFrame) return;
      const triggerLine = window.scrollY + window.innerHeight * 0.38;
      let current = 'hero';

      for (const sec of sections) {
        if (sec.id === 'hero') continue;
        if (triggerLine >= sec.offsetTop) {
          current = sec.id;
        }
      }

      if (current !== activeSectionId) {
        setActiveNav(current);
      }
    }

    window.addEventListener('scroll', updateSpyOnScroll, { passive: true });

    const revealItems = Array.from(document.querySelectorAll('.reveal-item'));

    function revealVisibleItems() {
      const triggerBottom = window.innerHeight * 0.96;
      for (const el of revealItems) {
        if (el.classList.contains('is-visible')) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerBottom) {
          el.classList.add('is-visible');
        }
      }
      if (aboutSection && !aboutSection.classList.contains('in-view')) {
        const aboutRect = aboutSection.getBoundingClientRect();
        if (aboutRect.top <= window.innerHeight * 0.82) {
          aboutSection.classList.add('in-view');
        }
      }
    }

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (entry.target === aboutSection) {
                aboutSection.classList.add('in-view');
              } else {
                entry.target.classList.add('is-visible');
              }
              revealObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
      );
      revealItems.forEach((el) => revealObs.observe(el));
      if (aboutSection) revealObs.observe(aboutSection);
      window.addEventListener('scroll', revealVisibleItems, { passive: true });
      revealVisibleItems();
    } else {
      revealItems.forEach((el) => el.classList.add('is-visible'));
      if (aboutSection) aboutSection.classList.add('in-view');
    }
  }

  // --- 8. PORTFOLIO FILTER TABS & CONTACT FORM ---
  function initPortfolioFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-glass-card');

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const filter = btn.getAttribute('data-filter');
        cards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const show = filter === 'all' || category === filter;
          card.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  function initContactForm() {
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const statusMsg = document.getElementById('formStatus');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>جاري الإرسال...</span>';
      }

      setTimeout(() => {
        if (statusMsg) {
          statusMsg.textContent = 'تم استلام رسالتك بنجاح! شكراً لتواصلك، سأقوم بالرد عليك خلال 24 ساعة.';
          statusMsg.className = 'form-status-msg success';
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>تم الإرسال بنجاح ✓</span>';
        }
        form.reset();
      }, 750);
    });
  }

  // --- INITIALIZE ---
  function init() {
    initNavIndicator();
    initSmoothNavigation();
    initMobileDrawer();
    initHeroParallax();
    initCosmicCanvas();
    initSectionObservers();
    initPortfolioFilters();
    initContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
