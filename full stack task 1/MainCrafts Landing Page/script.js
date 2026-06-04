(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Loading animation
  window.addEventListener('load', () => {
    const loader = $('#loader');
    if (!loader) return;
    loader.style.opacity = '0';
    loader.style.visibility = 'hidden';
    setTimeout(() => loader.remove(), 400);
  });

  // Mobile hamburger + dropdown behaviors
  const hamburger = $('#hamburger');
  const navLinks = $('#navLinks');

  const servicesDropdown = $('#servicesDropdown');
  const servicesToggle = $('#servicesToggle');
  const servicesMenu = $('#servicesMenu');

  const closeMobileMenu = () => {
    if (navLinks) navLinks.classList.remove('is-open');
    if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
  };

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Close menus on outside click
  document.addEventListener('click', (e) => {
    const target = e.target;

    // Services dropdown
    if (servicesDropdown && !servicesDropdown.contains(target)) {
      servicesMenu?.classList.remove('is-open');
      servicesToggle?.setAttribute('aria-expanded', 'false');
    }

    // Mobile nav
    if (navLinks && !navLinks.contains(target) && hamburger && !hamburger.contains(target)) {
      closeMobileMenu();
    }
  });

  // Toggle dropdown
  if (servicesToggle && servicesMenu) {
    servicesToggle.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = servicesMenu.classList.toggle('is-open');
      servicesToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close dropdown when selecting an item
    $$('#servicesMenu a').forEach((a) => {
      a.addEventListener('click', () => {
        servicesMenu.classList.remove('is-open');
        servicesToggle.setAttribute('aria-expanded', 'false');
        closeMobileMenu();
      });
    });
  }

  // Smooth scroll for anchor links
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;

      const id = href.slice(1);
      const section = document.getElementById(id);
      if (!section) return;

      e.preventDefault();
      closeMobileMenu();
      servicesMenu?.classList.remove('is-open');
      servicesToggle?.setAttribute('aria-expanded', 'false');

      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Active navigation highlighting + dropdown active state
  const navItems = $$('#navLinks .nav-link, #servicesMenu .dropdown-item');

  const getActiveSectionId = () => {
    const sections = ['home', 'features', 'services', 'contact'];
    const y = window.scrollY + 120;
    let active = 'home';
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= y) active = id;
    }
    return active;
  };

  const syncActive = () => {
    const active = getActiveSectionId();
    // Clear
    $$('#navLinks .nav-link').forEach((el) => el.classList.remove('is-active'));

    const map = {
      home: '#home',
      features: '#features',
      services: '#services',
      contact: '#contact'
    };

    const selector = `.nav-link[href="${map[active]}"]`;
    const match = $(`#navLinks ${selector.replace('.nav-link', '.nav-link')}`);
    const topLink = $(`#navLinks a.nav-link[href="${map[active]}"]`);
    topLink?.classList.add('is-active');
  };

  window.addEventListener('scroll', () => {
    syncActive();

    // Back to top visibility
    const backToTop = $('#backToTop');
    if (!backToTop) return;
    if (window.scrollY > 600) backToTop.classList.add('is-visible');
    else backToTop.classList.remove('is-visible');
  }, { passive: true });

  // Back-to-top
  const backToTop = $('#backToTop');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Scroll reveal animations
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const reveal = (el) => {
    el.classList.add('is-revealed');
  };

  const initReveal = () => {
    const els = $$('[data-reveal]');
    if (!els.length) return;

    if (prefersReduced) {
      els.forEach((el) => reveal(el));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    );

    els.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 90, 520)}ms`;
      io.observe(el);
    });
  };

  initReveal();

  // Contact form validation
  const form = $('#contactForm');
  const formStatus = $('#formStatus');

  const setFieldError = (field, msg) => {
    const errorEl = $(`[data-error-for="${field.id}"]`);
    if (!errorEl) return;
    errorEl.textContent = msg || '';
    field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };

  const validate = () => {
    if (!form) return false;

    const name = $('#name');
    const email = $('#email');
    const message = $('#message');

    let ok = true;

    const nameVal = name?.value.trim() || '';
    if (!nameVal) {
      setFieldError(name, 'Name is required.');
      ok = false;
    } else if (nameVal.length < 2) {
      setFieldError(name, 'Please enter a valid name.');
      ok = false;
    } else {
      setFieldError(name, '');
    }

    const emailVal = email?.value.trim() || '';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailVal) {
      setFieldError(email, 'Email is required.');
      ok = false;
    } else if (!emailRegex.test(emailVal)) {
      setFieldError(email, 'Please enter a valid email address.');
      ok = false;
    } else {
      setFieldError(email, '');
    }

    const msgVal = message?.value.trim() || '';
    if (!msgVal) {
      setFieldError(message, 'Message is required.');
      ok = false;
    } else if (msgVal.length < 10) {
      setFieldError(message, 'Please write at least 10 characters.');
      ok = false;
    } else {
      setFieldError(message, '');
    }

    if (ok && formStatus) formStatus.textContent = '';
    return ok;
  };

  if (form) {
    form.addEventListener('input', (e) => {
      const t = e.target;
      if (!t || !(t instanceof HTMLElement)) return;
      const id = t.id;
      if (!['name', 'email', 'message'].includes(id)) return;
      validate();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const isValid = validate();
      if (!isValid) {
        if (formStatus) formStatus.textContent = 'Please fix the highlighted fields.';
        return;
      }

      if (formStatus) {
        formStatus.textContent = 'Message sent! We will reach out to you soon.';
      }
      form.reset();
      // Clear errors
      ['name', 'email', 'message'].forEach((id) => {
        const field = document.getElementById(id);
        if (field) setFieldError(field, '');
      });
    });
  }
})();

