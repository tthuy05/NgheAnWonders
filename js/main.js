document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    const navToggle = document.querySelector('.nav__toggle');
    const navMenu = document.querySelector('.nav__menu');
    const navLinks = document.querySelectorAll('.nav__link');
    const backToTop = document.querySelector('.back-to-top');
    const heroBg = document.querySelector('.hero__bg');
    const cursor = document.querySelector('.cursor');
    const fadeItems = document.querySelectorAll('.fadeInUp');
    const lazyImages = document.querySelectorAll('.lazy-image');
    const favoriteButtons = document.querySelectorAll('.destination-card__favorite');
    const aboutSection = document.querySelector('#about');
    const counterNumbers = document.querySelectorAll('.about__counter-number');
    const contactForm = document.querySelector('.contact-form');

    const FAVORITES_KEY = 'ngheAnTravelFavorites';
    let countersStarted = false;

    const getFavorites = () => {
        try {
            return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
        } catch {
            return [];
        }
    };

    const saveFavorites = (favorites) => {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    };

    const updateHeaderState = () => {
        const isScrolled = window.scrollY > 50;
        header.classList.toggle('scrolled', isScrolled);
        backToTop.classList.toggle('is-visible', window.scrollY > 300);

        if (heroBg) {
            heroBg.style.transform = `translateY(${window.scrollY * 0.18}px) scale(1.04)`;
        }
    };

    // Custom cursor follows mouse and expands over interactive elements.
    if (cursor && window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('mousemove', (event) => {
            cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;
        });

        document.querySelectorAll('a, button, input, textarea').forEach((element) => {
            element.addEventListener('mouseenter', () => cursor.classList.add('is-hovering'));
            element.addEventListener('mouseleave', () => cursor.classList.remove('is-hovering'));
        });
    }

    const closeMobileMenu = () => {
        navToggle.classList.remove('is-active');
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
        document.body.classList.remove('nav-open');
    };

    navToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('is-open');
        navToggle.classList.toggle('is-active', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
        document.body.classList.toggle('nav-open', isOpen);
    });

    navLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                event.preventDefault();
                targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                closeMobileMenu();
            }
        });
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', updateHeaderState, { passive: true });
    updateHeaderState();

    // Reveal elements with fade-in animation when they enter the viewport.
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.16 });

    fadeItems.forEach((item) => revealObserver.observe(item));

    // Lazy load destination images and remove blur after loading.
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            const image = entry.target;
            const imageSrc = image.dataset.src;

            if (imageSrc) {
                image.src = imageSrc;
                image.addEventListener('load', () => image.classList.add('is-loaded'), { once: true });
                image.removeAttribute('data-src');
            }

            imageObserver.unobserve(image);
        });
    }, { rootMargin: '180px 0px', threshold: 0.01 });

    lazyImages.forEach((image) => imageObserver.observe(image));

    // Favorite hearts persist per destination in localStorage.
    const favorites = new Set(getFavorites());

    favoriteButtons.forEach((button) => {
        const card = button.closest('.destination-card');
        const destinationId = card.dataset.destinationId;

        if (favorites.has(destinationId)) {
            button.classList.add('is-active');
            button.textContent = '♥';
        }

        button.addEventListener('click', () => {
            if (favorites.has(destinationId)) {
                favorites.delete(destinationId);
                button.classList.remove('is-active');
                button.textContent = '♡';
            } else {
                favorites.add(destinationId);
                button.classList.add('is-active');
                button.textContent = '♥';
            }

            button.classList.remove('is-popping');
            void button.offsetWidth;
            button.classList.add('is-popping');
            saveFavorites([...favorites]);
        });
    });

    const runCounter = (element) => {
        const target = Number(element.dataset.target);
        const duration = 1500;
        const startTime = performance.now();

        const update = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            element.textContent = Math.round(target * easedProgress).toLocaleString('vi-VN');

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        };

        requestAnimationFrame(update);
    };

    const aboutObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting && !countersStarted) {
                countersStarted = true;
                counterNumbers.forEach(runCounter);
                aboutObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.35 });

    if (aboutSection) {
        aboutObserver.observe(aboutSection);
    }

    // Scroll spy keeps the current section highlighted in the navbar.
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
            });
        });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    document.querySelectorAll('.section[id]').forEach((section) => sectionObserver.observe(section));

    const setFieldError = (field, message) => {
        const error = contactForm.querySelector(`[data-error-for="${field.name}"]`);
        field.classList.toggle('is-invalid', Boolean(message));
        error.textContent = message;
    };

    const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const name = contactForm.elements.name;
        const email = contactForm.elements.email;
        const message = contactForm.elements.message;
        const status = contactForm.querySelector('.contact-form__status');
        let isValid = true;

        status.textContent = '';

        if (!name.value.trim()) {
            setFieldError(name, 'Vui lòng nhập họ tên.');
            isValid = false;
        } else {
            setFieldError(name, '');
        }

        if (!email.value.trim()) {
            setFieldError(email, 'Vui lòng nhập email.');
            isValid = false;
        } else if (!validateEmail(email.value.trim())) {
            setFieldError(email, 'Email chưa đúng định dạng.');
            isValid = false;
        } else {
            setFieldError(email, '');
        }

        if (!message.value.trim()) {
            setFieldError(message, 'Vui lòng nhập tin nhắn.');
            isValid = false;
        } else {
            setFieldError(message, '');
        }

        if (isValid) {
            contactForm.reset();
            status.textContent = 'Cảm ơn bạn! Tin nhắn đã được ghi nhận.';
        }
    });
});
