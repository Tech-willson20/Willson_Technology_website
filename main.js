/**
 * Willson Technology - Shared Interactive Behaviors
 */
(function () {
    'use strict';

    // 1. Navbar scroll state
    const navbar = document.querySelector('.navbar-custom');
    const updateNavbarScroll = () => {
        if (!navbar) return;
        navbar.classList.toggle('scrolled', window.scrollY > 30);
    };
    window.addEventListener('scroll', updateNavbarScroll, { passive: true });
    updateNavbarScroll();

    // 2. Smooth anchor scrolling + auto-close mobile menu
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });

            const navCollapse = document.querySelector('.navbar-collapse.show');
            if (navCollapse && window.bootstrap) {
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) bsCollapse.hide();
            }
        });
    });

    // 3. Active navigation highlight on index page sections
    const sections = document.querySelectorAll('section[id]');
    const sectionNavLinks = document.querySelectorAll('.navbar-nav a[href^="#"]');
    if (sections.length && sectionNavLinks.length) {
        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach((section) => {
                if (window.scrollY >= section.offsetTop - 180) {
                    current = section.getAttribute('id');
                }
            });
            sectionNavLinks.forEach((link) => {
                const isHome = link.getAttribute('href') === '#home' && !current;
                link.classList.toggle('active', isHome || link.getAttribute('href') === `#${current}`);
            });
        }, { passive: true });
    }

    // 4. IntersectionObserver fade-in animations
    const animatedEls = document.querySelectorAll(
        '.service-card, .portfolio-card, .testimonial-card, .team-card, .benefit-card, .process-card, .value-card, .service-item'
    );
    if ('IntersectionObserver' in window && animatedEls.length) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('fade-in');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
        );
        animatedEls.forEach((el) => observer.observe(el));
    }

    // 5. Pre-fill contact service selector from query parameter (?service=...) or click trigger
    const serviceSelect = document.getElementById('service');
    if (serviceSelect) {
        const params = new URLSearchParams(window.location.search);
        const requestedService = params.get('service');
        if (requestedService) {
            for (const opt of serviceSelect.options) {
                if (opt.value === requestedService) {
                    serviceSelect.value = requestedService;
                    break;
                }
            }
        }

        document.querySelectorAll('[data-select-service]').forEach((trigger) => {
            trigger.addEventListener('click', () => {
                const value = trigger.getAttribute('data-select-service');
                if (value) serviceSelect.value = value;
            });
        });
    }

    // 6. Portfolio category filter (portfolio.html & index.html)
    const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
    const portfolioItems = document.querySelectorAll('.portfolio-item[data-category]');
    if (filterButtons.length && portfolioItems.length) {
        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');
                filterButtons.forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');

                portfolioItems.forEach((item) => {
                    const cats = (item.getAttribute('data-category') || '').split(',');
                    const show = filter === 'all' || cats.includes(filter);
                    item.classList.toggle('d-none', !show);
                });
            });
        });
    }

    // 7. Portfolio Case Study Modal
    const caseModalEl = document.getElementById('caseStudyModal');
    if (caseModalEl && window.bootstrap) {
        const caseModal = new bootstrap.Modal(caseModalEl);
        document.querySelectorAll('[data-case-title]').forEach((trigger) => {
            trigger.addEventListener('click', () => {
                const set = (id, attr) => {
                    const el = document.getElementById(id);
                    if (el) el.textContent = trigger.getAttribute(attr) || '';
                };
                set('caseModalTitle', 'data-case-title');
                set('caseModalCategory', 'data-case-category');
                set('caseModalClient', 'data-case-client');
                set('caseModalTimeline', 'data-case-timeline');
                set('caseModalChallenge', 'data-case-challenge');
                set('caseModalSolution', 'data-case-solution');
                set('caseModalImpact', 'data-case-impact');
                set('caseModalStack', 'data-case-stack');

                const imgEl = document.getElementById('caseModalImg');
                if (imgEl) {
                    imgEl.src = trigger.getAttribute('data-case-img') || '';
                    imgEl.alt = trigger.getAttribute('data-case-title') || 'Project preview';
                }
                caseModal.show();
            });
        });
    }

    // 8. Contact Form AJAX submission with inline feedback (Formspree)
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const feedbackEl = document.getElementById('formFeedback');
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const defaultBtnHtml = submitBtn ? submitBtn.innerHTML : 'Send Inquiry';

        contactForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            if (!contactForm.checkValidity()) {
                contactForm.classList.add('was-validated');
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Sending...';
            }
            if (feedbackEl) {
                feedbackEl.className = 'alert d-none mt-3';
            }

            try {
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: new FormData(contactForm),
                    headers: { Accept: 'application/json' }
                });

                if (response.ok) {
                    contactForm.reset();
                    contactForm.classList.remove('was-validated');
                    if (feedbackEl) {
                        feedbackEl.className = 'alert alert-success mt-3';
                        feedbackEl.innerHTML =
                            '<strong>Inquiry received!</strong> Thank you for contacting Willson Technology. Our team in Kumasi will respond within 1 business day.';
                    }
                } else {
                    throw new Error('Submission failed');
                }
            } catch (err) {
                if (feedbackEl) {
                    feedbackEl.className = 'alert alert-warning mt-3';
                    feedbackEl.innerHTML =
                        'Could not submit online right now. Please email us directly at <a href="mailto:willsontechnology@gmail.com" class="alert-link">willsontechnology@gmail.com</a> or chat via <a href="https://wa.me/233594911261" target="_blank" rel="noopener noreferrer" class="alert-link">WhatsApp (+233 59 491 1261)</a>.';
                }
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = defaultBtnHtml;
                }
            }
        });
    }
})();
