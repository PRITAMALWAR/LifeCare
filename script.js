(function () {
    'use strict';

    // ========== Light / Dark theme ==========
    var THEME_KEY = 'lifecare-theme';
    var html = document.documentElement;
    var themeToggle = document.getElementById('themeToggle');
    var themeToggleMobile = document.getElementById('themeToggleMobile');

    function getTheme() {
        return html.getAttribute('data-theme') || 'light';
    }

    function setTheme(theme) {
        if (theme === 'dark') {
            html.setAttribute('data-theme', 'dark');
            localStorage.setItem(THEME_KEY, 'dark');
        } else {
            html.removeAttribute('data-theme');
            localStorage.setItem(THEME_KEY, 'light');
        }
    }

    function toggleTheme() {
        setTheme(getTheme() === 'dark' ? 'light' : 'dark');
    }

    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    if (themeToggleMobile) themeToggleMobile.addEventListener('click', toggleTheme);

    // ========== Loader ==========
    const loader = document.getElementById('loader');
    window.addEventListener('load', function () {
        setTimeout(function () {
            loader.classList.add('hidden');
        }, 1200);
    });

    // ========== Navbar scroll & active link ==========
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    const sections = document.querySelectorAll('section[id]');

    function updateNavbar() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        let current = '';
        const scrollY = window.scrollY + 120;
        sections.forEach(function (section) {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            if (scrollY >= top && scrollY < top + height) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(function (link) {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href === '#' + current) {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', updateNavbar);
    updateNavbar();

    // ========== Mobile menu (hamburger) ==========
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileOverlay = document.getElementById('mobileOverlay');
    const mobileMenuClose = document.getElementById('mobileMenuClose');
    const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

    function openMobile() {
        if (!hamburger || !mobileMenu) return;
        hamburger.classList.add('active');
        hamburger.setAttribute('aria-expanded', 'true');
        if (mobileOverlay) { mobileOverlay.classList.add('active'); mobileOverlay.setAttribute('aria-hidden', 'false'); }
        mobileMenu.classList.add('active');
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeMobile() {
        if (!hamburger || !mobileMenu) return;
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        if (mobileOverlay) { mobileOverlay.classList.remove('active'); mobileOverlay.setAttribute('aria-hidden', 'true'); }
        mobileMenu.classList.remove('active');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    if (hamburger) hamburger.addEventListener('click', function () {
        if (mobileMenu.classList.contains('active')) closeMobile();
        else openMobile();
    });

    if (mobileMenuClose) mobileMenuClose.addEventListener('click', closeMobile);
    if (mobileOverlay) mobileOverlay.addEventListener('click', closeMobile);

    mobileLinks.forEach(function (link) {
        link.addEventListener('click', closeMobile);
    });

    // ========== Smooth scroll for anchor links ==========
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ========== Appointment form validation ==========
    const form = document.getElementById('appointmentForm');
    const fields = {
        name: { el: document.getElementById('name'), error: document.getElementById('nameError'), validate: function (v) { return v.trim().length >= 2; }, msg: 'Please enter your full name (at least 2 characters).' },
        phone: { el: document.getElementById('phone'), error: document.getElementById('phoneError'), validate: function (v) { return /^[6-9]\d{9}$/.test(v.replace(/\s/g, '')); }, msg: 'Please enter a valid 10-digit Indian phone number.' },
        email: { el: document.getElementById('email'), error: document.getElementById('emailError'), validate: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, msg: 'Please enter a valid email address.' },
        department: { el: document.getElementById('department'), error: document.getElementById('departmentError'), validate: function (v) { return v.trim() !== ''; }, msg: 'Please select a department.' },
        date: { el: document.getElementById('date'), error: document.getElementById('dateError'), validate: function (v) { return v !== ''; }, msg: 'Please select a date.' },
        time: { el: document.getElementById('time'), error: document.getElementById('timeError'), validate: function (v) { return v !== ''; }, msg: 'Please select a time slot.' }
    };

    function showError(fieldKey) {
        const f = fields[fieldKey];
        if (!f || !f.el) return;
        f.el.classList.add('error');
        f.el.closest('.form-group').classList.add('has-error');
        if (f.error) {
            f.error.textContent = f.msg;
            f.error.style.display = 'block';
        }
    }

    function clearError(fieldKey) {
        const f = fields[fieldKey];
        if (!f || !f.el) return;
        f.el.classList.remove('error');
        f.el.closest('.form-group').classList.remove('has-error');
        if (f.error) f.error.style.display = 'none';
    }

    function validateForm() {
        let valid = true;
        Object.keys(fields).forEach(function (key) {
            const f = fields[key];
            const value = f.el ? f.el.value : '';
            if (f.validate(value)) {
                clearError(key);
            } else {
                showError(key);
                valid = false;
            }
        });
        return valid;
    }

    Object.keys(fields).forEach(function (key) {
        const f = fields[key];
        if (f.el) {
            f.el.addEventListener('input', function () { clearError(key); });
            f.el.addEventListener('change', function () { clearError(key); });
        }
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validateForm()) return;

        // Show toast
        const toast = document.getElementById('toast');
        toast.classList.add('show');
        setTimeout(function () {
            toast.classList.remove('show');
        }, 4000);

        form.reset();
        Object.keys(fields).forEach(clearError);
    });

    // ========== Testimonials slider ==========
    const track = document.getElementById('testimonialTrack');
    const slides = track ? track.querySelectorAll('.testimonial-slide') : [];
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dotsContainer = document.getElementById('sliderDots');
    const totalSlides = slides.length;
    let currentSlide = 0;
    let autoplayTimer;

    function goToSlide(index) {
        if (totalSlides === 0) return;
        currentSlide = (index + totalSlides) % totalSlides;
        if (track) track.style.transform = 'translateX(-' + currentSlide * 100 + '%)';
        updateDots();
        resetAutoplay();
    }

    function updateDots() {
        if (!dotsContainer) return;
        const dots = dotsContainer.querySelectorAll('.slider-dot');
        dots.forEach(function (dot, i) {
            dot.classList.toggle('active', i === currentSlide);
        });
    }

    function createDots() {
        if (!dotsContainer || totalSlides === 0) return;
        dotsContainer.innerHTML = '';
        for (let i = 0; i < totalSlides; i++) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
            dot.addEventListener('click', function () { goToSlide(i); });
            dotsContainer.appendChild(dot);
        }
    }

    function resetAutoplay() {
        clearInterval(autoplayTimer);
        autoplayTimer = setInterval(function () { goToSlide(currentSlide + 1); }, 5000);
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(currentSlide - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(currentSlide + 1); });

    createDots();
    if (totalSlides > 0) resetAutoplay();

    // ========== Scroll reveal ==========
    const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    const revealOffset = 80;

    function reveal() {
        revealEls.forEach(function (el) {
            const rect = el.getBoundingClientRect();
            const inView = rect.top < window.innerHeight - revealOffset;
            if (inView) el.classList.add('visible');
        });
    }

    window.addEventListener('scroll', reveal);
    window.addEventListener('load', reveal);
    reveal();

    // ========== Back to top ==========
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', function () {
            if (window.scrollY > 500) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });
        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ========== Newsletter form (optional) ==========
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var emailInput = this.querySelector('input[type="email"]');
            if (emailInput && emailInput.value.trim()) {
                // Could show a small thank-you message here
                this.reset();
            }
        });
    }
})();
