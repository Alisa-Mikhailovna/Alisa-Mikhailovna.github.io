document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initNavigation();
    initScrollSpy();
    initReadingProgress();
    initRussianWhispers();
    initCarousel();
    initImageFallbacks();
    initGalleryModal();
});

function initThemeToggle() {
    const btn = document.getElementById('themeToggle');
    if (!btn) return;

    const applyState = (isDark) => {
        if (isDark) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        btn.setAttribute('aria-pressed', String(isDark));
        btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    };

    const initialDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyState(initialDark);

    btn.addEventListener('click', () => {
        const nextDark = document.documentElement.getAttribute('data-theme') !== 'dark';
        applyState(nextDark);
        try {
            localStorage.setItem('theme', nextDark ? 'dark' : 'light');
        } catch (e) {}
    });
}

function initNavigation() {
    const toggle = document.querySelector('.nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;

    const closeMenu = () => {
        toggle.setAttribute('aria-expanded', 'false');
        menu.classList.remove('is-open');
    };

    toggle.addEventListener('click', () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!isOpen));
        menu.classList.toggle('is-open', !isOpen);
    });

    menu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menu.classList.contains('is-open')) {
            closeMenu();
            toggle.focus();
        }
    });
}

function initScrollSpy() {
    const hero = document.getElementById('top');
    const sections = document.querySelectorAll('.content-section');
    const navLinks = document.querySelectorAll('.nav-links a');
    if (!sections.length || !navLinks.length) return;

    const setActive = (id) => {
        navLinks.forEach((link) => {
            const isMatch = Boolean(id) && link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', isMatch);
        });
    };

    const observer = new IntersectionObserver(
        (entries) => {
            if (window.scrollY < 160) {
                setActive(null);
                return;
            }
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
                setActive(sections[sections.length - 1].id);
                return;
            }
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    if (entry.target === hero) {
                        setActive(null);
                    } else {
                        setActive(entry.target.id);
                    }
                }
            });
        },
        { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
    );

    if (hero) observer.observe(hero);
    sections.forEach((section) => observer.observe(section));

    window.addEventListener(
        'scroll',
        () => {
            if (window.scrollY < 160) {
                setActive(null);
            } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
                setActive(sections[sections.length - 1].id);
            }
        },
        { passive: true }
    );
}

function initReadingProgress() {
    const bar = document.querySelector('.read-progress');
    if (!bar || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;
    const update = () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
        bar.style.transform = `scaleX(${progress.toFixed(4)})`;
        ticking = false;
    };

    window.addEventListener(
        'scroll',
        () => {
            if (!ticking) {
                window.requestAnimationFrame(update);
                ticking = true;
            }
        },
        { passive: true }
    );
    update();
}

function initRussianWhispers() {
    const ruEl = document.getElementById('whisperRu');
    const romajiEl = document.getElementById('whisperRomaji');
    const counterEl = document.getElementById('whisperCounter');
    const meaningEl = document.getElementById('whisperMeaning');
    const nextBtn = document.getElementById('whisperNextBtn');
    const revealBtn = document.getElementById('whisperRevealBtn');
    const revealLabel = document.getElementById('whisperRevealLabel');

    if (!ruEl || !romajiEl || !counterEl || !meaningEl || !nextBtn || !revealBtn || !revealLabel) return;

    const phrases = [
        {
            ru: '«Милашка...»',
            romaji: 'Milashka',
            meaning: '“So cute...” — muttered under her breath when Masachika is dozing off next to her.'
        },
        {
            ru: '«Дурак...»',
            romaji: 'Durak',
            meaning: '“Dummy...” — her go-to Russian slip whenever she gets flustered.'
        },
        {
            ru: '«Посмотри на меня»',
            romaji: 'Posmotri na menya',
            meaning: '“Look at me” — whispered quietly while trying to pull his attention away from others.'
        }
    ];

    let index = 0;
    let revealed = false;

    const render = () => {
        const item = phrases[index];
        ruEl.textContent = item.ru;
        romajiEl.textContent = item.romaji;
        counterEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(phrases.length).padStart(2, '0')}`;
        meaningEl.textContent = item.meaning;
        meaningEl.hidden = !revealed;
        revealBtn.setAttribute('aria-expanded', String(revealed));
        revealLabel.textContent = revealed ? 'Hide meaning' : 'Translate';
    };

    nextBtn.addEventListener('click', () => {
        index = (index + 1) % phrases.length;
        render();
    });

    revealBtn.addEventListener('click', () => {
        revealed = !revealed;
        render();
    });

    render();
}

function initCarousel() {
    const carousel = document.querySelector('.portrait-frame');
    if (!carousel) return;

    const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
    const indicators = Array.from(carousel.querySelectorAll('.indicator'));
    const captionEl = carousel.querySelector('.carousel-caption');
    const counterEl = carousel.querySelector('.carousel-counter');
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');

    if (!slides.length) return;

    let currentIndex = 0;
    let autoTimer = null;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderSlide = (index) => {
        currentIndex = (index + slides.length) % slides.length;

        slides.forEach((slide, i) => {
            slide.classList.toggle('is-active', i === currentIndex);
        });

        indicators.forEach((dot, i) => {
            const active = i === currentIndex;
            dot.classList.toggle('is-active', active);
            dot.setAttribute('aria-selected', String(active));
        });

        if (captionEl) {
            captionEl.textContent = slides[currentIndex].dataset.title || '';
        }

        if (counterEl) {
            const num = String(currentIndex + 1).padStart(2, '0');
            const total = String(slides.length).padStart(2, '0');
            counterEl.textContent = `${num} / ${total}`;
        }
    };

    const stopAuto = () => {
        if (autoTimer) {
            clearInterval(autoTimer);
            autoTimer = null;
        }
    };

    const startAuto = () => {
        if (prefersReducedMotion) return;
        stopAuto();
        autoTimer = setInterval(() => renderSlide(currentIndex + 1), 4500);
    };

    prevBtn?.addEventListener('click', () => {
        renderSlide(currentIndex - 1);
        startAuto();
    });

    nextBtn?.addEventListener('click', () => {
        renderSlide(currentIndex + 1);
        startAuto();
    });

    indicators.forEach((dot) => {
        dot.addEventListener('click', () => {
            const target = Number(dot.dataset.slideTo);
            if (!Number.isNaN(target)) {
                renderSlide(target);
                startAuto();
            }
        });
    });

    carousel.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            renderSlide(currentIndex - 1);
            startAuto();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            renderSlide(currentIndex + 1);
            startAuto();
        }
    });

    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);
    carousel.addEventListener('focusin', stopAuto);
    carousel.addEventListener('focusout', startAuto);

    renderSlide(0);
    startAuto();
}

function initImageFallbacks() {
    document.querySelectorAll('.carousel-image, .gallery-image').forEach((img) => {
        img.addEventListener('error', () => {
            img.hidden = true;
            const fallback = img.nextElementSibling;
            if (fallback && fallback.classList.contains('image-fallback')) {
                fallback.hidden = false;
            }
        });
    });
}

function initGalleryModal() {
    const modal = document.getElementById('galleryModal');
    const panel = modal?.querySelector('.modal-panel');
    const closeBtn = document.getElementById('modalCloseBtn');
    const prevBtn = document.getElementById('modalPrevBtn');
    const nextBtn = document.getElementById('modalNextBtn');
    const modalCounter = document.getElementById('modalCounter');
    const modalTitle = document.getElementById('modalTitle');
    const modalCategory = document.getElementById('modalCategory');
    const modalImage = document.getElementById('modalImage');
    const modalDescription = document.getElementById('modalDescription');
    const triggers = Array.from(document.querySelectorAll('[data-gallery-item]'));

    if (!modal || !panel || !closeBtn || !triggers.length) return;

    let lastFocused = null;
    let activeIndex = 0;

    const getFocusable = () =>
        Array.from(
            panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        );

    const renderItem = (idx) => {
        activeIndex = (idx + triggers.length) % triggers.length;
        const item = triggers[activeIndex];

        modalTitle.textContent = item.dataset.title || '';
        modalCategory.textContent = item.dataset.category || '';
        modalImage.src = item.dataset.src || '';
        modalImage.alt = item.dataset.title || '';
        modalDescription.textContent = item.dataset.description || '';

        if (modalCounter) {
            modalCounter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(triggers.length).padStart(2, '0')}`;
        }
    };

    const openModal = (trigger, idx) => {
        lastFocused = trigger;
        renderItem(idx);
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
    };

    const closeModal = () => {
        if (modal.hidden) return;
        modal.hidden = true;
        document.body.style.overflow = '';
        if (lastFocused && typeof lastFocused.focus === 'function') {
            lastFocused.focus();
        }
    };

    triggers.forEach((item, idx) => {
        item.addEventListener('click', () => openModal(item, idx));
    });

    prevBtn?.addEventListener('click', () => renderItem(activeIndex - 1));
    nextBtn?.addEventListener('click', () => renderItem(activeIndex + 1));
    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (modal.hidden) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal();
            return;
        }

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            renderItem(activeIndex - 1);
            return;
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault();
            renderItem(activeIndex + 1);
            return;
        }

        if (event.key === 'Tab') {
            const focusable = getFocusable();
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
}
