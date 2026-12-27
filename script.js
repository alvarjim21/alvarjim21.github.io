(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Actualización automática del año de copyright en el footer
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Estado de la barra de navegación fija al hacer scroll
     ------------------------------------------------------------------------ */
  const header = document.getElementById('cabecera');
  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* ------------------------------------------------------------------------
     3. Menú móvil accesible (abrir/cerrar, Escape y clic exterior)
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  const setMenuOpen = (isOpen) => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute(
      'aria-label',
      isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
    );
    navMenu.classList.toggle('is-open', isOpen);
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (!navMenu.classList.contains('is-open')) return;
      if (!header || !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && navMenu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Indicador de sección activa en la barra de navegación
     ------------------------------------------------------------------------ */
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  if (sections.length && navLinks.length) {
    const updateActiveNav = () => {
      const marker = window.scrollY + Math.min(window.innerHeight * 0.35, 240);
      let activeId = sections[0].id;

      sections.forEach((section) => {
        if (section.offsetTop <= marker) {
          activeId = section.id;
        }
      });

      // Si el usuario llegó al final de la página, marca la última sección
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (atBottom) {
        activeId = sections[sections.length - 1].id;
      }

      navLinks.forEach((link) => {
        const isMatch = link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('is-active', isMatch);
        if (isMatch) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    updateActiveNav();
    window.addEventListener('scroll', updateActiveNav, { passive: true });
    window.addEventListener('resize', updateActiveNav, { passive: true });
  }

  /* ------------------------------------------------------------------------
     5. Animaciones discretas al hacer scroll (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  if (revealItems.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -36px 0px'
        }
      );

      revealItems.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     6. Filtro interactivo para "Prácticas Realizadas en la Carrera"
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const practiceCards = Array.from(document.querySelectorAll('.practice-card'));
  const filterStatus = document.getElementById('filter-status');

  const getCategories = (card) =>
    (card.dataset.categories || '')
      .split(/\s+/)
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

  if (filterButtons.length && practiceCards.length) {
    filterButtons.forEach((btn) => {
      const filter = btn.dataset.filter || 'todos';
      const countEl = btn.querySelector('.filter-btn__count');
      if (!countEl) return;

      const count =
        filter === 'todos'
          ? practiceCards.length
          : practiceCards.filter((card) => getCategories(card).includes(filter)).length;

      countEl.textContent = String(count);
    });

    const applyFilter = (selectedFilter) => {
      let visibleCount = 0;

      practiceCards.forEach((card) => {
        const matches =
          selectedFilter === 'todos' || getCategories(card).includes(selectedFilter);

        card.classList.toggle('is-hidden', !matches);
        if (matches) {
          visibleCount += 1;
          // Garantiza visibilidad inmediata incluso si la tarjeta no había hecho scroll aún
          card.classList.add('is-visible');
        }
      });

      filterButtons.forEach((btn) => {
        const isActive = btn.dataset.filter === selectedFilter;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      if (filterStatus) {
        const label =
          selectedFilter === 'todos'
            ? `Mostrando ${visibleCount} de ${practiceCards.length} prácticas`
            : `Mostrando ${visibleCount} de ${practiceCards.length} prácticas en ${
                selectedFilter === 'programacion'
                  ? 'Programación'
                  : selectedFilter === 'diseno'
                    ? 'Diseño'
                    : 'Móviles'
              }`;
        filterStatus.textContent = label;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'todos';
        applyFilter(filter);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Selector de capturas en tarjetas de prácticas
     ------------------------------------------------------------------------ */
  const galleryCards = Array.from(document.querySelectorAll('[data-gallery]'));

  galleryCards.forEach((card) => {
    const slides = Array.from(card.querySelectorAll('.practice-slide'));
    const switchButtons = Array.from(card.querySelectorAll('.shot-btn'));
    if (!slides.length || !switchButtons.length) return;

    switchButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.shot;
        slides.forEach((slide) => {
          const isMatch = slide.dataset.slide === target;
          slide.classList.toggle('is-active', isMatch);
          slide.hidden = !isMatch;
        });

        switchButtons.forEach((other) => {
          const isSelected = other === btn;
          other.classList.toggle('is-active', isSelected);
          other.setAttribute('aria-pressed', String(isSelected));
        });
      });
    });
  });
})();
