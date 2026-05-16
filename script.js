/* =============================================
   DUET University — script.js
   Clean, modular, no-framework JavaScript
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================
     1. PAGE LOADER
  ========================================== */
  const loader = document.getElementById('pageLoader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 1400);
  });


  /* ==========================================
     2. DARK / LIGHT MODE TOGGLE
  ========================================== */
  const html        = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  // Restore saved preference
  const savedTheme = localStorage.getItem('duet-theme') || 'light';
  html.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('duet-theme', next);
  });


  /* ==========================================
     3. NAVBAR — scroll effect + active link
  ========================================== */
  const navbar    = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');

  const onScroll = () => {
    // Scrolled class
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    // Back to top visibility
    backToTop.classList.toggle('visible', window.scrollY > 400);
    // Active nav link
    setActiveLink();
    // Scroll reveal
    revealOnScroll();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  function setActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const links    = document.querySelectorAll('.nav-link');
    let current    = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 130) current = s.id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + current);
    });
  }


  /* ==========================================
     4. HAMBURGER / MOBILE MENU
  ========================================== */
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    mobileMenu.setAttribute('aria-hidden', !isOpen);
  });

  // Close on link click
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!navbar.contains(e.target) && !mobileMenu.contains(e.target)) {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    }
  });


  /* ==========================================
     5. SMOOTH SCROLL for all anchor links
  ========================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  /* ==========================================
     6. LIVE COUNTDOWN TIMER
  ========================================== */
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 18);
  deadline.setHours(23, 59, 59, 0);

  const pad = n => String(n).padStart(2, '0');

  function tickCountdown() {
    const diff = deadline - new Date();
    if (diff <= 0) return;
    document.getElementById('cd-days').textContent  = pad(Math.floor(diff / 864e5));
    document.getElementById('cd-hours').textContent = pad(Math.floor((diff % 864e5) / 36e5));
    document.getElementById('cd-mins').textContent  = pad(Math.floor((diff % 36e5) / 6e4));
    document.getElementById('cd-secs').textContent  = pad(Math.floor((diff % 6e4) / 1e3));
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);


  /* ==========================================
     7. COURSE FILTER TABS
  ========================================== */
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      document.querySelectorAll('.course-card').forEach(card => {
        const match = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('hidden', !match);
        if (match) {
          // Re-trigger entrance animation
          card.style.animation = 'none';
          card.offsetHeight; // force reflow
          card.style.animation = 'cardFadeIn 0.4s ease forwards';
        }
      });
    });
  });


  /* ==========================================
     8. TESTIMONIALS SLIDER
  ========================================== */
  const track  = document.getElementById('tTrack');
  const tCards = Array.from(track.querySelectorAll('.t-card'));
  const dotsEl = document.getElementById('tDots');
  let tCurrent = 0;
  let tPerView = getPerView();
  let tMax     = Math.max(0, tCards.length - tPerView);
  let autoPlay;

  function getPerView() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768)  return 2;
    return 1;
  }

  function buildDots() {
    dotsEl.innerHTML = '';
    const count = tMax + 1;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      dot.className = 't-dot' + (i === tCurrent ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(dot);
    }
  }

  function goTo(idx) {
    tCurrent = Math.max(0, Math.min(idx, tMax));
    const cardW = tCards[0].offsetWidth + 22; // gap
    track.style.transform = `translateX(-${tCurrent * cardW}px)`;
    dotsEl.querySelectorAll('.t-dot').forEach((d, i) => d.classList.toggle('active', i === tCurrent));
  }

  function startAuto() {
    autoPlay = setInterval(() => goTo(tCurrent >= tMax ? 0 : tCurrent + 1), 5000);
  }

  document.getElementById('tPrev').addEventListener('click', () => { goTo(tCurrent - 1); resetAuto(); });
  document.getElementById('tNext').addEventListener('click', () => { goTo(tCurrent + 1); resetAuto(); });

  function resetAuto() { clearInterval(autoPlay); startAuto(); }

  track.addEventListener('mouseenter', () => clearInterval(autoPlay));
  track.addEventListener('mouseleave', startAuto);

  // Swipe support (mobile)
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(diff > 0 ? tCurrent + 1 : tCurrent - 1);
  });

  window.addEventListener('resize', () => {
    tPerView = getPerView();
    tMax     = Math.max(0, tCards.length - tPerView);
    tCurrent = Math.min(tCurrent, tMax);
    buildDots(); goTo(tCurrent);
  });

  buildDots();
  startAuto();


  /* ==========================================
     9. SCROLL REVEAL
  ========================================== */
  const revealEls = document.querySelectorAll('.reveal');

  function revealOnScroll() {
    const viewH = window.innerHeight;
    revealEls.forEach(el => {
      if (el.getBoundingClientRect().top < viewH - 70) {
        el.classList.add('visible');
      }
    });
  }
  revealOnScroll(); // run once immediately


  /* ==========================================
     10. ANIMATED STAT COUNTERS (hero)
  ========================================== */
  let counted = false;
  const heroStats = document.querySelector('.hero-stats');

  function runCounters() {
    document.querySelectorAll('.stat-n').forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      const dur    = 1800;
      const step   = 16;
      const inc    = target / (dur / step);
      let val      = 0;
      const timer  = setInterval(() => {
        val += inc;
        if (val >= target) { val = target; clearInterval(timer); }
        el.textContent = Math.floor(val).toLocaleString();
      }, step);
    });
  }

  if (heroStats) {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !counted) {
        runCounters();
        counted = true;
      }
    }, { threshold: 0.5 });
    obs.observe(heroStats);
  }


  /* ==========================================
     11. FORM VALIDATION + SUBMISSION
  ========================================== */
  const submitBtn = document.getElementById('submitBtn');
  const toast     = document.getElementById('toast');

  submitBtn.addEventListener('click', () => {
    const fields = [
      { el: document.getElementById('f-name'),    val: document.getElementById('f-name').value.trim() },
      { el: document.getElementById('f-email'),   val: document.getElementById('f-email').value.trim() },
      { el: document.getElementById('f-phone'),   val: document.getElementById('f-phone').value.trim() },
      { el: document.getElementById('f-program'), val: document.getElementById('f-program').value },
    ];

    let valid = true;
    fields.forEach(({ el, val }) => {
      const group = el.closest('.form-group');
      if (!val) {
        valid = false;
        group.style.borderColor = '#ef4444';
        group.style.animation   = 'shake 0.4s ease';
        setTimeout(() => {
          group.style.borderColor = '';
          group.style.animation   = '';
        }, 900);
      }
    });
    if (!valid) return;

    // Email format check
    const emailEl  = document.getElementById('f-email');
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailReg.test(emailEl.value.trim())) {
      const g = emailEl.closest('.form-group');
      g.style.borderColor = '#ef4444';
      g.style.animation   = 'shake 0.4s ease';
      setTimeout(() => { g.style.borderColor=''; g.style.animation=''; }, 900);
      return;
    }

    // Submit
    submitBtn.innerHTML  = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
    submitBtn.disabled   = true;

    setTimeout(() => {
      // Reset form
      ['f-name','f-email','f-phone'].forEach(id => document.getElementById(id).value = '');
      document.getElementById('f-program').value = '';

      submitBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Application Sent!';
      submitBtn.style.background = '#10b981';

      // Show toast
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 4000);

      setTimeout(() => {
        submitBtn.innerHTML        = '<i class="fa-solid fa-paper-plane"></i> Submit Application';
        submitBtn.style.background = '';
        submitBtn.disabled         = false;
      }, 3000);
    }, 1500);
  });

}); // end DOMContentLoaded


/* ==========================================
   INJECTED KEYFRAMES (shake + cardFadeIn)
========================================== */
const injectedStyles = document.createElement('style');
injectedStyles.textContent = `
  @keyframes shake {
    0%,100% { transform:translateX(0); }
    20%,60%  { transform:translateX(-6px); }
    40%,80%  { transform:translateX(6px); }
  }
  @keyframes cardFadeIn {
    from { opacity:0; transform:translateY(10px); }
    to   { opacity:1; transform:translateY(0); }
  }
`;
document.head.appendChild(injectedStyles);
