/**
 * Corazón de México — Interactive JS
 * Parallax · Frame Studio Animations · Quiz · Drawers · Counters
 */

document.addEventListener('DOMContentLoaded', () => {

    /* =============================================
       1. HERO TITLE REVEAL (clip-path)
    ============================================= */
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) {
        requestAnimationFrame(() => {
            heroSection.classList.add('is-ready');
        });

        // Hero label + subtitle stagger
        const heroAnimEls = heroSection.querySelectorAll('.frame-animate');
        heroAnimEls.forEach((el, i) => {
            setTimeout(() => el.classList.add('is-visible'), 300 + i * 150);
        });
    }


    /* =============================================
       2. PROMO BAR CLOSE
    ============================================= */
    const promoBar = document.getElementById('promo-bar');
    const promoClose = document.getElementById('promo-close');
    const header = document.getElementById('navbar');

    if (promoClose && promoBar) {
        promoClose.addEventListener('click', () => {
            promoBar.style.height = promoBar.offsetHeight + 'px';
            promoBar.style.overflow = 'hidden';
            promoBar.style.transition = 'height 0.35s ease, opacity 0.35s ease';
            requestAnimationFrame(() => {
                promoBar.style.height = '0';
                promoBar.style.opacity = '0';
            });
            setTimeout(() => {
                promoBar.style.display = 'none';
                if (header) {
                    header.style.top = '0';
                    header.classList.add('promo-hidden');
                }
            }, 380);
        });
    }


    /* =============================================
       3. NAVBAR SCROLL STATE
    ============================================= */
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;

        if (header) {
            header.classList.toggle('scrolled', scrollY > 60);
        }
        lastScroll = scrollY;
    }, { passive: true });


    /* =============================================
       4. MULTI-LAYER PARALLAX
    ============================================= */
    const parallaxFar = document.querySelector('.parallax-far');
    const parallaxEls = document.querySelectorAll('.parallax-element[data-parallax]');

    function updateParallax() {
        const scrollY = window.scrollY;

        // Hero background far layer
        if (parallaxFar && scrollY < window.innerHeight * 1.5) {
            parallaxFar.style.transform = `translate3d(0, ${scrollY * 0.35}px, 0)`;
        }

        // Sectional parallax elements (historia image, visit bg)
        parallaxEls.forEach(el => {
            const rate = parseFloat(el.dataset.parallax) || 0.1;
            const rect = el.closest('section')?.getBoundingClientRect();
            if (!rect) return;
            if (rect.bottom < 0 || rect.top > window.innerHeight) return;

            const offset = (window.innerHeight / 2 - rect.top - rect.height / 2);
            el.style.transform = `translate3d(0, ${offset * rate}px, 0)`;
        });
    }

    window.addEventListener('scroll', updateParallax, { passive: true });
    updateParallax();


    /* =============================================
       5. FRAME STUDIO — IntersectionObserver Reveal
    ============================================= */
    const animElements = document.querySelectorAll(
        '.frame-animate:not(.hero-section .frame-animate), .stagger-up'
    );

    const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
        });
    }, {
        rootMargin: '0px 0px -80px 0px',
        threshold: 0.08,
    });

    animElements.forEach(el => revealObserver.observe(el));


    /* =============================================
       6. STATS COUNTER ANIMATION
    ============================================= */
    const statNums = document.querySelectorAll('.stat-num[data-target]');

    const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.dataset.target, 10);
            const duration = 1400;
            const start = performance.now();

            function tick(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.round(eased * target);
                if (progress < 1) requestAnimationFrame(tick);
            }

            requestAnimationFrame(tick);
            obs.unobserve(el);
        });
    }, { threshold: 0.5 });

    statNums.forEach(el => counterObserver.observe(el));


    /* =============================================
       7. DRAWERS — Menu & Cart
    ============================================= */
    const menuBtn      = document.getElementById('menu-toggle');
    const closeMenuBtn = document.getElementById('close-menu');
    const drawerMenu   = document.getElementById('drawer');
    const menuOverlay  = document.getElementById('drawer-overlay');

    const openCartBtn  = document.getElementById('open-cart');
    const closeCartBtn = document.getElementById('close-cart');
    const cartDrawer   = document.getElementById('cart-drawer');
    const cartOverlay  = document.getElementById('cart-overlay');

    function openDrawer(drawer, overlay) {
        drawer?.classList.add('active');
        overlay?.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer(drawer, overlay) {
        drawer?.classList.remove('active');
        overlay?.classList.remove('active');
        document.body.style.overflow = '';
    }

    menuBtn?.addEventListener('click', () => openDrawer(drawerMenu, menuOverlay));
    closeMenuBtn?.addEventListener('click', () => closeDrawer(drawerMenu, menuOverlay));
    menuOverlay?.addEventListener('click', () => closeDrawer(drawerMenu, menuOverlay));

    openCartBtn?.addEventListener('click', () => openDrawer(cartDrawer, cartOverlay));
    closeCartBtn?.addEventListener('click', () => closeDrawer(cartDrawer, cartOverlay));
    cartOverlay?.addEventListener('click', () => closeDrawer(cartDrawer, cartOverlay));

    // Close menu when clicking a nav link
    document.querySelectorAll('.drawer-links a').forEach(link => {
        link.addEventListener('click', () => closeDrawer(drawerMenu, menuOverlay));
    });

    // Escape key closes any open drawer
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeDrawer(drawerMenu, menuOverlay);
            closeDrawer(cartDrawer, cartOverlay);
        }
    });


    /* =============================================
       8. COFFEE QUIZ
    ============================================= */
    const questions = [
        {
            q: '1. ¿Cómo te sientes en este momento?',
            options: [
                { text: 'Con mucha energía',    value: 'energico' },
                { text: 'Buscando relajarme',   value: 'relajado' },
            ],
        },
        {
            q: '2. ¿Qué sabor prefieres en tu café?',
            options: [
                { text: 'Chocolate y caramelo', value: 'dulce' },
                { text: 'Cítrico y frutal',     value: 'frutal' },
            ],
        },
        {
            q: '3. ¿Cómo preparas tu café generalmente?',
            options: [
                { text: 'Prensa / Espresso',    value: 'fuerte' },
                { text: 'V60 / Chemex',         value: 'suave' },
            ],
        },
    ];

    const results = {
        light: {
            name:  'Chiapas Finca "El Edén"',
            desc:  'Notas brillantes de frutos rojos y caramelo claro. Perfecto para inspirarte.',
        },
        bold: {
            name:  'Mezcla Oaxaca "Alebrije"',
            desc:  'Un abrazo cálido de chocolate oscuro y miel. Para balancear tu día.',
        },
        new: {
            name:  'Veracruz Natural "Sol"',
            desc:  'Floral y cítrico, con un finish vivo como un día de sol en la Condesa.',
        },
    };

    let currentQ = 0;
    let answers  = [];

    const questionEl        = document.getElementById('quiz-question');
    const optionsEl         = document.getElementById('quiz-options');
    const questionContainer = document.getElementById('quiz-question-container');
    const resultContainer   = document.getElementById('quiz-result-container');
    const resultName        = document.getElementById('result-name');
    const resultDesc        = document.getElementById('result-desc');
    const progressBar       = document.getElementById('progress-bar');
    const resetBtn          = document.getElementById('quiz-reset');

    function setProgress(step) {
        if (progressBar) {
            progressBar.style.width = `${((step + 1) / questions.length) * 100}%`;
        }
    }

    function renderQuestion(index) {
        if (index >= questions.length) { showResult(); return; }

        setProgress(index);
        const q = questions[index];
        questionEl.textContent = q.q;
        optionsEl.innerHTML = '';

        q.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'btn btn-outline quiz-btn';
            btn.textContent = opt.text;
            btn.addEventListener('click', () => {
                answers.push(opt.value);
                currentQ++;

                questionContainer.style.opacity = '0';
                questionContainer.style.transform = 'translateY(-8px)';
                setTimeout(() => {
                    questionContainer.style.transition = 'none';
                    questionContainer.style.transform = 'translateY(8px)';
                    renderQuestion(currentQ);
                    requestAnimationFrame(() => {
                        questionContainer.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                        questionContainer.style.opacity = '1';
                        questionContainer.style.transform = 'translateY(0)';
                    });
                }, 250);
            });
            optionsEl.appendChild(btn);
        });

        questionContainer.style.transition = 'none';
        questionContainer.style.opacity = '1';
        questionContainer.style.transform = 'translateY(0)';
    }

    function showResult() {
        if (progressBar) progressBar.style.width = '100%';

        let pick;
        if (answers.includes('frutal') || answers.includes('suave')) {
            pick = answers.includes('energico') ? results.new : results.light;
        } else {
            pick = results.bold;
        }

        resultName.textContent = pick.name;
        resultDesc.textContent = pick.desc;

        questionContainer.classList.add('hidden');
        resultContainer.classList.remove('hidden');
    }

    resetBtn?.addEventListener('click', () => {
        currentQ = 0;
        answers  = [];
        resultContainer.classList.add('hidden');
        questionContainer.classList.remove('hidden');
        questionContainer.style.opacity = '1';
        questionContainer.style.transform = 'none';
        renderQuestion(0);
    });

    if (questionEl) {
        renderQuestion(0);
        questionContainer.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    }


    /* =============================================
       9. PRODUCT CARD — Quick Add to Cart
    ============================================= */
    document.querySelectorAll('.btn-quick-add').forEach(btn => {
        btn.addEventListener('click', () => {
            // Pulse animation on cart icon
            const cartIcon = document.querySelector('.cart-btn');
            cartIcon?.classList.add('cart-pulse');
            setTimeout(() => cartIcon?.classList.remove('cart-pulse'), 600);

            // Update badge
            const badge = document.querySelector('.cart-count');
            if (badge) {
                const current = parseInt(badge.textContent, 10) || 0;
                badge.textContent = current + 1;
                badge.style.transform = 'scale(1.5)';
                setTimeout(() => badge.style.transform = 'scale(1)', 300);
            }

            // Open cart drawer
            setTimeout(() => openDrawer(cartDrawer, cartOverlay), 400);
        });
    });


    /* =============================================
       10. 3D CARD TILT (Artistas)
    ============================================= */
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width  - 0.5;
            const y = (e.clientY - rect.top)  / rect.height - 0.5;

            card.style.transform = `
                translateY(-10px)
                rotateY(${x * 8}deg)
                rotateX(${-y * 8}deg)
                scale3d(1.02, 1.02, 1.02)
            `;
            card.style.transition = 'transform 0.1s ease';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
        });
    });


    /* =============================================
       11. NEWSLETTER FORM
    ============================================= */
    const newsletterForm = document.getElementById('newsletter-form');
    newsletterForm?.addEventListener('submit', e => {
        e.preventDefault();
        const input = newsletterForm.querySelector('input');
        const btn   = newsletterForm.querySelector('button');
        if (!input?.value) return;

        btn.innerHTML = '<i class="ph ph-check"></i>';
        btn.style.background = 'var(--accent-teal)';
        input.value = '';
        input.placeholder = '¡Ya eres parte de la familia!';

        setTimeout(() => {
            btn.innerHTML = '<i class="ph ph-paper-plane-right"></i>';
            btn.style.background = '';
            input.placeholder = 'tu@correo.com';
        }, 3500);
    });


    /* =============================================
       12. ALEBRIJE BLOB MOUSE PARALLAX (Hero)
    ============================================= */
    const heroEl = document.querySelector('.hero-section');
    if (heroEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        heroEl.addEventListener('mousemove', e => {
            const { width, height, left, top } = heroEl.getBoundingClientRect();
            const cx = (e.clientX - left) / width  - 0.5;
            const cy = (e.clientY - top)  / height - 0.5;

            document.querySelectorAll('.alebrije-blob').forEach((blob, i) => {
                const factor = (i % 2 === 0 ? 1 : -1) * (14 + i * 4);
                blob.style.transform = `translate(${cx * factor}px, ${cy * factor}px)`;
                blob.style.transition = 'transform 0.8s ease';
            });
        });

        heroEl.addEventListener('mouseleave', () => {
            document.querySelectorAll('.alebrije-blob').forEach(blob => {
                blob.style.transform = '';
                blob.style.transition = 'transform 1.2s ease';
            });
        });
    }

});
