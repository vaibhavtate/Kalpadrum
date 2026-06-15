/**
 * ============================================================
 * Kalpadram Super Bazar — Premium Grocery Supermarket
 * Main JavaScript File
 * ============================================================
 *
 * Features:
 *  1. Smooth Scroll Navigation
 *  2. Sticky Navbar with Glassmorphic Scroll Effect
 *  3. Mobile Menu Toggle (Hamburger ↔ X)
 *  4. Scroll Reveal Animations (IntersectionObserver)
 *  5. Product Category Filter with Fade Animation
 *  6. Scroll-to-Top Button
 *  7. Counter Animation (Count-Up)
 *  8. Navbar Active Link Highlight on Scroll
 *  9. WhatsApp Order Integration
 * 10. Lazy Loading Images
 * 11. Typewriter Effect (Hero Subtitle)
 * 12. Parallax Effect (Hero Background)
 * 13. All wrapped in DOMContentLoaded
 *
 * Vanilla JS · No frameworks · ES6+ · Production-ready
 * ============================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ──────────────────────────────────────────────
  // UTILITY HELPERS
  // ──────────────────────────────────────────────

  /**
   * Safely query the DOM — returns null (and optionally warns)
   * instead of throwing when an element is missing.
   */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /** Throttle helper – limits fn execution to once per `delay` ms */
  const throttle = (fn, delay = 100) => {
    let lastCall = 0;
    return (...args) => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        fn(...args);
      }
    };
  };

  /** Debounce helper – delays fn execution until `delay` ms of silence */
  const debounce = (fn, delay = 150) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  // ──────────────────────────────────────────────
  // GLOBAL REFERENCES
  // ──────────────────────────────────────────────

  const NAVBAR_HEIGHT   = 70;   // px – sticky navbar offset
  const SCROLL_TOP_SHOW = 500;  // px – when to reveal "back to top"

  const navbar       = qs('.navbar');
  const hamburger    = qs('.hamburger');
  const mobileMenu   = qs('.mobile-menu');
  const scrollTopBtn = qs('.scroll-top-btn');
  const heroSection  = qs('.hero, #hero, [data-hero]');

  // ──────────────────────────────────────────────
  // 1. SMOOTH SCROLL NAVIGATION
  // ──────────────────────────────────────────────

  /**
   * All anchor links that point to an on-page section (#…)
   * scroll smoothly with an offset for the sticky navbar.
   */
  const initSmoothScroll = () => {
    const anchors = qsa('a[href^="#"]');

    anchors.forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const targetEl = qs(targetId);
        if (!targetEl) return;

        e.preventDefault();

        const topPos =
          targetEl.getBoundingClientRect().top +
          window.pageYOffset -
          NAVBAR_HEIGHT;

        window.scrollTo({ top: topPos, behavior: 'smooth' });

        // Update URL hash without jumping
        if (history.pushState) {
          history.pushState(null, null, targetId);
        }
      });
    });
  };

  // ──────────────────────────────────────────────
  // 2. STICKY NAVBAR WITH SCROLL EFFECT
  // ──────────────────────────────────────────────

  /**
   * Adds `.scrolled` class when page is scrolled past 50 px —
   * CSS hooks this to apply a glassmorphic backdrop / shadow.
   */
  const handleNavbarScroll = () => {
    if (!navbar) return;

    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  // ──────────────────────────────────────────────
  // 3. MOBILE MENU TOGGLE
  // ──────────────────────────────────────────────

  /**
   * Hamburger (.hamburger) toggles .active on itself AND on
   * the mobile menu (.mobile-menu).  Clicking a nav-link inside
   * the mobile menu also closes it.  Body scroll is locked while
   * the menu is open.
   */
  const initMobileMenu = () => {
    if (!hamburger || !mobileMenu) return;
    if (mobileMenu.classList.contains('menu-initialized')) return;
    mobileMenu.classList.add('menu-initialized');

    const toggleMenu = (forceClose = false) => {
      const shouldOpen = forceClose ? false : !mobileMenu.classList.contains('active');

      hamburger.classList.toggle('active', shouldOpen);
      mobileMenu.classList.toggle('active', shouldOpen);

      // Prevent background scrolling when menu is open
      document.body.style.overflow = shouldOpen ? 'hidden' : '';
    };

    // Hamburger click
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    // Close menu when any nav link inside is clicked
    qsa('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', () => toggleMenu(true));
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (
        mobileMenu.classList.contains('active') &&
        !mobileMenu.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        toggleMenu(true);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
        toggleMenu(true);
      }
    });
  };

  // ──────────────────────────────────────────────
  // 4. SCROLL REVEAL ANIMATIONS
  // ──────────────────────────────────────────────

  /**
   * IntersectionObserver watches every `.reveal` element.
   * When 15 % of it enters the viewport the `.active` class is
   * added (CSS drives the transition).  Children can use
   * `data-delay="200"` (ms) for staggered entrance.
   *
   * Each element is unobserved after reveal (trigger-once).
   */
  const initScrollReveal = () => {
    const reveals = qsa('.reveal');
    if (!reveals.length) return;

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const el = entry.target;
          const delay = parseInt(el.dataset.delay, 10) || 0;

          // Apply staggered delay if set
          if (delay > 0) {
            setTimeout(() => el.classList.add('active'), delay);
          } else {
            el.classList.add('active');
          }

          // Only trigger once — stop watching after reveal
          observer.unobserve(el);
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px', // trigger slightly before fully visible
      }
    );

    reveals.forEach((el) => revealObserver.observe(el));
  };

  // ──────────────────────────────────────────────
  // 5. PRODUCT CATEGORY FILTER
  // ──────────────────────────────────────────────

  /**
   * Filter buttons carry `data-category`.  Clicking one fades
   * out non-matching product cards and fades in matching ones.
   * The "all" category shows everything.
   */
  const initCategoryFilter = () => {
    const filterBtns  = qsa('[data-category]');
    const productCards = qsa('.product-card, [data-category-item]');

    if (!filterBtns.length || !productCards.length) return;

    /**
     * Perform the filter with a smooth opacity transition.
     * Hides non-matching cards after a short delay so the
     * fade-out animation finishes before `display:none`.
     */
    const filterProducts = (category) => {
      productCards.forEach((card) => {
        const cardCategory =
          card.dataset.category || card.dataset.categoryItem || '';

        const shouldShow =
          category === 'all' || cardCategory === category;

        if (shouldShow) {
          card.style.display = '';
          // Force reflow to enable transition
          void card.offsetHeight;
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
          card.style.pointerEvents = '';
          card.dataset.filtering = 'false';
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          card.style.pointerEvents = 'none';
          card.dataset.filtering = 'true';

          // Wait for fade-out, then hide (only if still filtered)
          setTimeout(() => {
            if (card.dataset.filtering === 'true') {
              card.style.display = 'none';
            }
          }, 350);
        }
      });
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        // Toggle .active class on buttons
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.dataset.category;
        filterProducts(category);
      });
    });
  };

  // ──────────────────────────────────────────────
  // 6. SCROLL-TO-TOP BUTTON
  // ──────────────────────────────────────────────

  /**
   * Appears after scrolling past SCROLL_TOP_SHOW px.
   * Clicks smoothly scroll back to the top.
   */
  const handleScrollTopVisibility = () => {
    if (!scrollTopBtn) return;

    if (window.scrollY > SCROLL_TOP_SHOW) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  };

  const initScrollTop = () => {
    if (!scrollTopBtn) return;

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  // ──────────────────────────────────────────────
  // 7. COUNTER ANIMATION
  // ──────────────────────────────────────────────

  /**
   * Elements with `.counter` animate from 0 → data-target over
   * ~2 seconds using requestAnimationFrame for smoothness.
   * Each counter triggers once when scrolled into view.
   */
  const initCounterAnimation = () => {
    const counters = qsa('.counter');
    if (!counters.length) return;

    /**
     * Animate a single counter element from 0 to its target.
     * @param {HTMLElement} el
     */
    const animateCounter = (el) => {
      if (el.classList.contains('counter-animated')) return;
      el.classList.add('counter-animated');
      const target   = parseInt(el.dataset.target, 10) || 0;
      const duration = 2000; // ms
      const start    = performance.now();

      const step = (timestamp) => {
        const elapsed  = timestamp - start;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out-quad for a nice deceleration feel
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(easedProgress * target);

        el.textContent = current.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target.toLocaleString();
        }
      };

      requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.3 }
    );

    counters.forEach((el) => counterObserver.observe(el));
  };

  // ──────────────────────────────────────────────
  // 8. NAVBAR ACTIVE LINK HIGHLIGHT
  // ──────────────────────────────────────────────

  /**
   * As the user scrolls, the nav link for the currently visible
   * section receives the `.active` class.  Uses
   * IntersectionObserver for a performant, scroll-event-free
   * implementation.
   */
  const initActiveNavHighlight = () => {
    const navLinks = qsa('.nav-link, .navbar a[href^="#"]');
    const sections = qsa('section[id]');

    if (!navLinks.length || !sections.length) return;

    /**
     * Set the active link that matches the given section id.
     * @param {string} id – the section id (without #)
     */
    const setActive = (id) => {
      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        if (href === `#${id}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    };

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        rootMargin: `-${NAVBAR_HEIGHT + 1}px 0px -40% 0px`,
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  };

  // ──────────────────────────────────────────────
  // 9. WHATSAPP ORDER INTEGRATION
  // ──────────────────────────────────────────────

  /**
   * Binds every WhatsApp order button to open a pre-filled
   * WhatsApp chat.  Product-specific buttons include the
   * product name in the message.
   */
  const initWhatsAppButtons = () => {
    const PHONE = '918261033949';
    const BASE_MSG = 'Hi I want to order groceries';

    // General order buttons
    const generalBtns = qsa(
      '.whatsapp-btn, .order-btn, [data-whatsapp], .btn-whatsapp'
    );

    generalBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();

        // Check if this button has a product-specific name
        const productName =
          btn.dataset.product ||
          btn.closest('.product-card, [data-product-name]')?.dataset
            .productName ||
          btn.closest('.product-card')?.querySelector(
            '.product-name, .product-title, h3, h4'
          )?.textContent?.trim() ||
          '';

        let message = BASE_MSG;
        if (productName) {
          message = `Hi, I want to order: ${productName}`;
        }

        const encodedMsg = encodeURIComponent(message);
        const url = `https://wa.me/${PHONE}?text=${encodedMsg}`;

        window.open(url, '_blank', 'noopener,noreferrer');
      });
    });
  };

  // ──────────────────────────────────────────────
  // 10. LAZY LOADING IMAGES
  // ──────────────────────────────────────────────

  /**
   * Adds native `loading="lazy"` to every <img> that doesn't
   * already have it AND is positioned below the initial fold
   * (≈ first viewport height).
   *
   * For browsers without native support, a lightweight
   * IntersectionObserver fallback is provided for images
   * with `data-src`.
   */
  const initLazyLoading = () => {
    // --- Native lazy loading ---
    const allImages = qsa('img');
    const viewportH = window.innerHeight;

    allImages.forEach((img) => {
      // Skip images already in the first viewport (above the fold)
      const rect = img.getBoundingClientRect();
      if (rect.top < viewportH) return;

      if (!img.hasAttribute('loading')) {
        img.setAttribute('loading', 'lazy');
      }
    });

    // --- Fallback for data-src pattern ---
    const lazyImages = qsa('img[data-src]');
    if (!lazyImages.length) return;

    if ('IntersectionObserver' in window) {
      const imgObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
            }
            if (img.dataset.srcset) {
              img.srcset = img.dataset.srcset;
              img.removeAttribute('data-srcset');
            }
            img.classList.add('loaded');
            observer.unobserve(img);
          });
        },
        { rootMargin: '200px 0px' } // start loading 200px before viewport
      );

      lazyImages.forEach((img) => imgObserver.observe(img));
    } else {
      // Fallback: load all immediately
      lazyImages.forEach((img) => {
        if (img.dataset.src) img.src = img.dataset.src;
        if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      });
    }
  };

  // ──────────────────────────────────────────────
  // 11. TYPEWRITER EFFECT
  // ──────────────────────────────────────────────

  /**
   * Types out the text content of `.typewriter` character by
   * character with a blinking cursor effect.
   * The element should hold the full text; JS clears it and
   * re-types it on load.
   */
  const initTypewriter = () => {
    const el = qs('.typewriter');
    if (!el || el.classList.contains('typewriter-initialized')) return;

    el.classList.add('typewriter-initialized');
    const fullText = el.textContent.trim();
    if (!fullText) return;

    el.textContent = '';
    el.style.borderRight = '2px solid currentColor'; // cursor
    el.style.display = 'inline-block';

    let charIndex = 0;
    let typeTimeout = null;
    let blinkInterval = null;
    const speed = 60; // ms per character

    const cleanup = () => {
      if (typeTimeout) clearTimeout(typeTimeout);
      if (blinkInterval) clearInterval(blinkInterval);
    };

    const type = () => {
      if (charIndex < fullText.length) {
        el.textContent += fullText.charAt(charIndex);
        charIndex++;
        typeTimeout = setTimeout(type, speed);
      } else {
        // Blink cursor 3 times then remove it
        let blinks = 0;
        blinkInterval = setInterval(() => {
          el.style.borderRight =
            el.style.borderRight === 'none'
              ? '2px solid currentColor'
              : 'none';
          blinks++;
          if (blinks >= 6) {
            clearInterval(blinkInterval);
            blinkInterval = null;
            el.style.borderRight = 'none';
          }
        }, 400);
      }
    };

    // Start typing after a short delay so page settles
    typeTimeout = setTimeout(type, 500);
  };

  // ──────────────────────────────────────────────
  // 12. PARALLAX EFFECT
  // ──────────────────────────────────────────────

  /**
   * Applies a subtle vertical parallax to the hero section's
   * background-image.  The background moves at 40 % of the
   * scroll speed, creating a depth illusion.
   *
   * Disabled on mobile / prefers-reduced-motion for
   * performance and accessibility.
   */
  const initParallax = () => {
    if (!heroSection) return;

    // Respect reduced-motion preference
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    // Disable on small screens for performance
    const isMobile = window.innerWidth < 768;
    if (isMobile) return;

    const handleParallax = () => {
      const scrolled = window.scrollY;
      const heroHeight = heroSection.offsetHeight;

      // Only apply when hero is in view or we're scrolling through it
      if (scrolled < heroHeight * 1.5) {
        const offset = scrolled * 0.4;
        heroSection.style.backgroundPositionY = `calc(50% + ${offset}px)`;
      }
    };

      window.addEventListener('scroll', throttle(handleParallax, 16), {
      passive: true,
    });
  };

  // ──────────────────────────────────────────────
  // 13. HERO SLIDER
  // ──────────────────────────────────────────────

  const initHeroSlider = () => {
    const slides = qsa('.hero-slide');
    const prevBtn = qs('#heroPrev');
    const nextBtn = qs('#heroNext');
    const dotsWrapper = qs('#sliderDots');
    if (!slides.length || !prevBtn || !nextBtn || !dotsWrapper) return;

    let activeIndex = slides.findIndex((slide) => slide.classList.contains('active'));
    if (activeIndex < 0) activeIndex = 0;
    let autoplayTimer = null;
    const AUTO_DELAY = 5500;

    const updateActiveSlide = (index) => {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, idx) => {
        slide.classList.toggle('active', idx === activeIndex);
      });
      qsa('.slider-dot', dotsWrapper).forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeIndex);
      });
    };

    const goNext = () => updateActiveSlide(activeIndex + 1);
    const goPrev = () => updateActiveSlide(activeIndex - 1);
    const resetAutoplay = () => {
      clearInterval(autoplayTimer);
      autoplayTimer = setInterval(goNext, AUTO_DELAY);
    };

    dotsWrapper.innerHTML = '';
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot';
      dot.setAttribute('aria-label', `Show slide ${idx + 1}`);
      dot.addEventListener('click', () => {
        updateActiveSlide(idx);
        resetAutoplay();
      });
      dotsWrapper.appendChild(dot);
    });

    prevBtn.addEventListener('click', () => {
      goPrev();
      resetAutoplay();
    });

    nextBtn.addEventListener('click', () => {
      goNext();
      resetAutoplay();
    });

    updateActiveSlide(activeIndex);
    resetAutoplay();
  };

  const initHeroInteriorSlider = () => {
    const interiorSlider = qs('.hero-interior-slider');
    if (!interiorSlider) return;

    const interiors = qsa('.hero-interior-image', interiorSlider);
    if (!interiors.length) return;

    let current = interiors.findIndex((slide) => slide.classList.contains('active'));
    if (current < 0) current = 0;

    const rotate = () => {
      interiors[current].classList.remove('active');
      current = (current + 1) % interiors.length;
      interiors[current].classList.add('active');
    };

    setInterval(rotate, 5200);
  };



  // ──────────────────────────────────────────────
  // SCROLL EVENT CONSOLIDATION
  // ──────────────────────────────────────────────

  /**
   * A single, throttled scroll handler that runs all
   * scroll-dependent functions together to avoid multiple
   * independent listeners.
   */
  const onScroll = throttle(() => {
    handleNavbarScroll();
    handleScrollTopVisibility();
  }, 50);

  window.addEventListener('scroll', onScroll, { passive: true });

  // ──────────────────────────────────────────────
  // PRODUCT CARD TRANSITION STYLES (injected)
  // ──────────────────────────────────────────────

  /**
   * Inject a minimal <style> block for product filter
   * transitions so the JS filter animation works even without
   * pre-existing CSS for it.
   */
  const injectFilterStyles = () => {
    const styleId = 'kalpadram-filter-transitions';
    if (qs(`#${styleId}`)) return;

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      .product-card,
      [data-category-item] {
        transition: opacity 0.35s ease, transform 0.35s ease;
      }
    `;
    document.head.appendChild(style);
  };

  // ──────────────────────────────────────────────
  // KEYBOARD ACCESSIBILITY HELPERS
  // ──────────────────────────────────────────────

  /**
   * Ensure interactive elements that aren't natively focusable
   * (e.g. filter buttons implemented as <div>) can be activated
   * via Enter or Space.
   */
  const initKeyboardAccessibility = () => {
    qsa('[data-category], .hamburger').forEach((el) => {
      // Add tabindex if missing
      if (!el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
      }

      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          el.click();
        }
      });
    });
  };

  // ──────────────────────────────────────────────
  // SMOOTH PAGE LOAD REVEAL
  // ──────────────────────────────────────────────

  /**
   * Removes a `.loading` class from the body (if present) after
   * a short delay, enabling a graceful page-load transition.
   */
  const initPageLoad = () => {
    requestAnimationFrame(() => {
      document.body.classList.remove('loading');
      document.body.classList.add('loaded');
    });
  };

  // ──────────────────────────────────────────────
  // RESIZE HANDLER
  // ──────────────────────────────────────────────

  /**
   * On resize, close the mobile menu if the window is wide
   * enough for the desktop nav, and re-evaluate parallax.
   */
  const onResize = debounce(() => {
    if (window.innerWidth >= 768 && mobileMenu) {
      hamburger?.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    }
  }, 200);

  // ──────────────────────────────────────────────
  // 15. STORE BRANCH SWITCHER
  // ──────────────────────────────────────────────

  const initBranchSwitcher = () => {
    const tabs = qsa('.branch-tab');
    const maps = {
      vasai: {
        url: "https://maps.google.com/maps?q=19.406501,72.8729527&t=&z=15&ie=UTF8&iwloc=&output=embed",
        label: "Vasai East, Palghar - 401208"
      },
      nalasopara: {
        url: "https://maps.google.com/maps?q=19.4164393,72.8274537&t=&z=15&ie=UTF8&iwloc=&output=embed",
        label: "Nalasopara East, Palghar - 401209"
      }
    };

    if (!tabs.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');

        const branch = tab.dataset.branch;

        // Hide all branch cards, show active one
        qsa('.branch-info-card').forEach((card) => {
          card.style.display = 'none';
        });
        const activeCard = qs(`#info-${branch}`);
        if (activeCard) {
          activeCard.style.display = 'flex';
        }

        // Update iframe map URL and label
        const iframe = qs('#branchMap');
        const label = qs('#branchMapLabel');
        if (iframe && maps[branch]) {
          iframe.src = maps[branch].url;
        }
        if (label && maps[branch]) {
          label.textContent = maps[branch].label;
        }
      });
    });
  };

  // ──────────────────────────────────────────────
  // 16. STORE GALLERY SLIDER
  // ──────────────────────────────────────────────

  const initStoreGallery = () => {
    const slides = qsa('.gallery-slide');
    const prevBtn = qs('#galPrev');
    const nextBtn = qs('#galNext');
    const dotsWrapper = qs('#galDots');
    if (!slides.length || !prevBtn || !nextBtn || !dotsWrapper) return;

    let activeIndex = slides.findIndex((slide) => slide.classList.contains('active'));
    if (activeIndex < 0) activeIndex = 0;
    let autoplayTimer = null;
    const AUTO_DELAY = 5000;

    const updateActiveSlide = (index) => {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, idx) => {
        slide.classList.toggle('active', idx === activeIndex);
      });
      qsa('.gal-dot', dotsWrapper).forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeIndex);
      });
    };

    const goNext = () => updateActiveSlide(activeIndex + 1);
    const goPrev = () => updateActiveSlide(activeIndex - 1);
    const resetAutoplay = () => {
      clearInterval(autoplayTimer);
      autoplayTimer = setInterval(goNext, AUTO_DELAY);
    };

    dotsWrapper.innerHTML = '';
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'gal-dot';
      dot.setAttribute('aria-label', `Show slide ${idx + 1}`);
      dot.addEventListener('click', () => {
        updateActiveSlide(idx);
        resetAutoplay();
      });
      dotsWrapper.appendChild(dot);
    });

    prevBtn.addEventListener('click', () => {
      goPrev();
      resetAutoplay();
    });

    nextBtn.addEventListener('click', () => {
      goNext();
      resetAutoplay();
    });

    updateActiveSlide(activeIndex);
    resetAutoplay();
  };

  // ──────────────────────────────────────────────
  // INITIALIZATION
  // ──────────────────────────────────────────────

  /**
   * Master initialiser — each feature initialiser is wrapped in
   * a try-catch so a failure in one feature doesn't break the
   * rest of the site.
   */
  const init = () => {
    const features = [
      ['Smooth Scroll',       initSmoothScroll],
      ['Mobile Menu',         initMobileMenu],
      ['Scroll Reveal',       initScrollReveal],
      ['Category Filter',     initCategoryFilter],
      ['Scroll To Top',       initScrollTop],
      ['Counter Animation',   initCounterAnimation],
      ['Active Nav Highlight', initActiveNavHighlight],
      ['WhatsApp Buttons',    initWhatsAppButtons],
      ['Lazy Loading',        initLazyLoading],
      ['Typewriter Effect',   initTypewriter],
      ['Parallax Effect',     initParallax],
      ['Hero Slider',         initHeroSlider],
      ['Hero Interior Slider', initHeroInteriorSlider],
       ['Branch Switcher',     initBranchSwitcher],
      ['Store Gallery',       initStoreGallery],
      ['Filter Styles',       injectFilterStyles],
      ['Keyboard A11y',       initKeyboardAccessibility],
      ['Page Load',           initPageLoad],
    ];

    features.forEach(([name, fn]) => {
      try {
        fn();
      } catch (err) {
        console.warn(`[Kalpadram] Failed to initialise "${name}":`, err);
      }
    });

    // Run scroll handlers once on load to set initial state
    handleNavbarScroll();
    handleScrollTopVisibility();
  };

  // 🚀 Go!
  init();
});
