/* JAVASCRIPT */
document.addEventListener('DOMContentLoaded', function () {
    // Inicializar todos los componentes
    initMobileMenu();
    initLogoCarousel();
    initAccordion();
    initTestimonialsCarousel();
});

/* MENU MÓVIL */
function initMobileMenu() {
    const hamburger = document.querySelector('.header-hamburger');
    const menu = document.querySelector('.header-menu');

    if (!hamburger || !menu) return;

    hamburger.addEventListener('click', () => {
        menu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // Cerrar menú al hacer click en un enlace
    const menuLinks = menu.querySelectorAll('a');
    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });

    // Cerrar menú al hacer click fuera
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !hamburger.contains(e.target)) {
            menu.classList.remove('active');
            hamburger.classList.remove('active');
        }
    });
}

/* CARROUSEL LOGO - SCROLL INFINITO */
function initLogoCarousel() {
    const track = document.querySelector('.logo-carousel-track');

    if (!track) return;

    const items = track.querySelectorAll('.logo-carousel-item');

    if (items.length === 0) return;

    // Duplicar logos para efecto infinito
    items.forEach(item => {
        const clone = item.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
    });

    // Ajustar velocidad según pantalla
    adjustLogoSpeed(track);

    window.addEventListener('resize', debounce(() => {
        adjustLogoSpeed(track);
    }, 250));
}

function adjustLogoSpeed(track) {
    const screenWidth = window.innerWidth;
    let duration;

    if (screenWidth <= 576) {
        duration = '12s';
    } else if (screenWidth <= 768) {
        duration = '15s';
    } else if (screenWidth <= 1024) {
        duration = '18s';
    } else {
        duration = '20s';
    }

    track.style.animationDuration = duration;
}

/* COMPONENTE ACORDEON */
function initAccordion() {
    const accordionItems = document.querySelectorAll('[data-accordion]');

    if (accordionItems.length === 0) return;

    accordionItems.forEach(item => {
        const trigger = item.querySelector('[data-accordion-trigger]');
        const toggle = item.querySelector('.acordeon-toggle');

        if (!trigger) return;

        trigger.addEventListener('click', () => {
            toggleAccordion(item, toggle);
        });

        trigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleAccordion(item, toggle);
            }
        });

        trigger.setAttribute('tabindex', '0');
        trigger.setAttribute('role', 'button');
    });
}

function toggleAccordion(item, toggle) {
    const isActive = item.classList.contains('active');

    if (isActive) {
        item.classList.remove('active');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
    } else {
        item.classList.add('active');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
    }
}

/* CARROUSEL TESTIMONIALS - INFINITE LOOP*/
function initTestimonialsCarousel() {
    const carousel = document.querySelector('[data-carousel]');
    if (!carousel) return;

    const track = carousel.querySelector('.carrousel-track');
    const originalCards = Array.from(carousel.querySelectorAll('.carrousel-card'));
    const dots = Array.from(carousel.querySelectorAll('.carrousel-dot'));
    const prevBtn = carousel.querySelector('.carrousel-btn-prev');
    const nextBtn = carousel.querySelector('.carrousel-btn-next');
    const container = carousel.querySelector('.carrousel-container');

    if (!track || originalCards.length === 0) return;

    const total = originalCards.length;
    let current = 0;
    let isMoving = false;

    // Clonar cards para loop infinito (al final)
    originalCards.forEach(card => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
    });

    // Clonar cards para loop infinito (al principio)
    originalCards.slice().reverse().forEach(card => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.insertBefore(clone, track.firstChild);
    });

    const allCards = Array.from(track.querySelectorAll('.carrousel-card'));

    // Posición inicial (sin animación)
    setPositionInstant(total);
    updateState();

    // Event listeners
    prevBtn.addEventListener('click', goPrev);
    nextBtn.addEventListener('click', goNext);

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => goToSlide(i));
    });

    track.addEventListener('transitionend', handleTransitionEnd);

    // Touch/Swipe support
    let touchStart = 0;
    track.addEventListener('touchstart', e => {
        if (isMoving) return;
        touchStart = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', e => {
        if (isMoving) return;
        const diff = touchStart - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
            diff > 0 ? goNext() : goPrev();
        }
    }, { passive: true });

    // Keyboard support
    carousel.setAttribute('tabindex', '0');
    carousel.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goPrev();
        }
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            goNext();
        }
    });

    // Resize handler
    window.addEventListener('resize', debounce(() => {
        setPositionInstant(current + total);
        updateState();
    }, 250));

    function goNext() {
        if (isMoving) return;
        isMoving = true;
        current++;
        moveTo(current + total);
    }

    function goPrev() {
        if (isMoving) return;
        isMoving = true;
        current--;
        moveTo(current + total);
    }

    function goToSlide(index) {
        if (isMoving) return;
        const realCurrent = getRealIndex();
        if (index === realCurrent) return;

        isMoving = true;
        current += (index - realCurrent);
        moveTo(current + total);
    }

    function moveTo(index) {
        track.style.transition = 'transform 0.5s ease-in-out';
        setPosition(index);
        updateState();
    }

    function setPosition(index) {
        const cardWidth = getCardWidth();
        const containerWidth = container.offsetWidth;
        const cardPx = (cardWidth / 100) * containerWidth;
        const offset = (containerWidth - cardPx) / 2;
        const translateX = -(index * cardWidth) + (offset / containerWidth * 100);
        track.style.transform = `translateX(${translateX}%)`;
    }

    function setPositionInstant(index) {
        track.style.transition = 'none';
        setPosition(index);
        // Forzar reflow
        void track.offsetHeight;
    }

    function handleTransitionEnd() {
        isMoving = false;

        // Loop infinito: saltar sin animación cuando llegamos a los clones
        if (current >= total) {
            current = current % total;
            setPositionInstant(current + total);
        } else if (current < 0) {
            current = total + (current % total);
            if (current === total) current = 0;
            setPositionInstant(current + total);
        }
    }

    function getCardWidth() {
        const w = window.innerWidth;
        if (w > 1200) return 50;
        if (w > 1024) return 60;
        if (w > 768) return 70;
        if (w > 576) return 85;
        return 92;
    }

    function getRealIndex() {
        let idx = current % total;
        if (idx < 0) idx += total;
        return idx;
    }

    function updateState() {
        const activeIndex = current + total;

        // Actualizar clases de las cards
        allCards.forEach((card, i) => {
            card.classList.remove('active', 'prev', 'next');
            if (i === activeIndex) {
                card.classList.add('active');
            } else if (i === activeIndex - 1) {
                card.classList.add('prev');
            } else if (i === activeIndex + 1) {
                card.classList.add('next');
            }
        });

        // Actualizar dots
        const realIdx = getRealIndex();
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === realIdx);
        });
    }
}

/* FUNCIONALIDADES */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}