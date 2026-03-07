/* ============================================
   TEXLA TURF — V2 Scripts
   GSAP ScrollTrigger + Vanilla JS
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // --- Mobile Nav ---
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('--open');
      nav.classList.toggle('--menu-open', links.classList.contains('--open'));
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      links.classList.remove('--open');
      nav.classList.remove('--menu-open');
    }));
  }

  // --- Navbar scroll effect ---
  const nav = document.getElementById('nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('--scrolled', window.scrollY > 80);
    }, { passive: true });
  }

  // --- Wait for GSAP ---
  if (typeof gsap === 'undefined') {
    // Fallback: just show everything if GSAP fails to load
    document.querySelectorAll('.reveal, .stagger > *, .hero__headline .word, .hero__sub, .hero__ctas, .hero__phone, .hero__scroll').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // --- Hero entrance ---
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' }});

  heroTl
    .to('.hero .t-label', { opacity: 1, y: 0, duration: 0.8, delay: 0.3 })
    .to('.hero__headline .word', {
      y: 0, opacity: 1, duration: 1, stagger: 0.15
    }, '-=0.4')
    .to('.hero__sub', { y: 0, opacity: 1, duration: 0.8 }, '-=0.5')
    .to('.hero__ctas', { y: 0, opacity: 1, duration: 0.8 }, '-=0.5')
    .to('.hero__phone', { opacity: 1, duration: 0.8 }, '-=0.4')
    .to('.hero__scroll', { opacity: 1, duration: 0.8 }, '-=0.6');

  // --- Scroll reveals ---
  gsap.utils.toArray('.reveal').forEach(el => {
    gsap.fromTo(el,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true
        }
      }
    );
  });

  // --- Stagger reveals ---
  gsap.utils.toArray('.stagger').forEach(container => {
    const children = container.children;
    gsap.fromTo(children,
      { y: 30, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.6,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: container,
          start: 'top 85%',
          once: true
        }
      }
    );
  });

  // --- Stat counter animation ---
  document.querySelectorAll('.stat__number[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const text = el.dataset.text || '';

    if (text) return; // Skip text-only stats like "SE TX"

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 2,
          ease: 'power2.out',
          onUpdate: function() {
            el.textContent = Math.round(this.targets()[0].val) + suffix;
          }
        });
      }
    });
  });

  // --- Before/After sliders ---
  document.querySelectorAll('[data-ba]').forEach(slider => {
    const afterWrap = slider.querySelector('.ba-slider__after');
    const handle = slider.querySelector('.ba-slider__handle');
    let isDragging = false;

    function setPosition(x) {
      const rect = slider.getBoundingClientRect();
      let pct = ((x - rect.left) / rect.width) * 100;
      pct = Math.max(2, Math.min(98, pct));
      afterWrap.style.clipPath = `inset(0 0 0 ${pct}%)`;
      handle.style.left = pct + '%';
    }

    // Initialize at 50%
    afterWrap.style.clipPath = 'inset(0 0 0 50%)';

    slider.addEventListener('mousedown', (e) => { e.preventDefault(); isDragging = true; setPosition(e.clientX); });
    slider.addEventListener('touchstart', (e) => { isDragging = true; setPosition(e.touches[0].clientX); }, { passive: true });
    slider.addEventListener('dragstart', (e) => e.preventDefault());

    window.addEventListener('mousemove', (e) => { if (isDragging) setPosition(e.clientX); });
    window.addEventListener('touchmove', (e) => { if (isDragging) setPosition(e.touches[0].clientX); }, { passive: true });

    window.addEventListener('mouseup', () => isDragging = false);
    window.addEventListener('touchend', () => isDragging = false);
  });

  // --- Parallax on hero image ---
  gsap.to('.hero__bg img', {
    y: '20%',
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  // --- Gallery items scale on scroll ---
  gsap.utils.toArray('.gallery__item').forEach(item => {
    gsap.fromTo(item,
      { scale: 0.9, opacity: 0 },
      {
        scale: 1, opacity: 1, duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 90%',
          once: true
        }
      }
    );
  });

});
