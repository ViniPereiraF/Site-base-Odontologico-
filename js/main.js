// ===== HEADER SCROLL =====
var header = document.querySelector('header');
if (header) {
  window.addEventListener('scroll', function() {
    if (window.scrollY > 60) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  });
}

// ===== MOBILE MENU =====
var toggle = document.querySelector('.menu-toggle');
var nav = document.querySelector('nav');
if (toggle && nav) {
  toggle.addEventListener('click', function() {
    nav.classList.toggle('open');
    var spans = toggle.querySelectorAll('span');
    if (nav.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    }
  });
  nav.querySelectorAll('a').forEach(function(a) {
    a.addEventListener('click', function() {
      nav.classList.remove('open');
      var spans = toggle.querySelectorAll('span');
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    });
  });
}

// ===== REVEAL ON SCROLL =====
var reveals = document.querySelectorAll('.reveal');
if (reveals.length) {
  var revealObs = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry, i) {
      if (entry.isIntersecting) {
        setTimeout(function() { entry.target.classList.add('visible'); }, i * 80);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(function(el) { revealObs.observe(el); });
}

// ===== ACTIVE NAV LINK =====
var navLinks = document.querySelectorAll('nav a');
var currentPage = window.location.pathname.split('/').pop() || 'index.html';
navLinks.forEach(function(link) {
  var href = link.getAttribute('href');
  if (!href) return;
  var hrefPage = href.split('/').pop();
  if (hrefPage === currentPage || (currentPage === '' && hrefPage === 'index.html')) {
    link.classList.add('active');
  }
});

// ===== COUNTER ANIMATION =====
function animateCounter(el, target) {
  var start = performance.now();
  var suffix = el.dataset.suffix || '';
  var duration = 1800;
  function update(ts) {
    var elapsed = ts - start;
    var progress = Math.min(elapsed / duration, 1);
    var ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * ease) + suffix;
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(update);
}

var counters = document.querySelectorAll('.stat-number[data-target]');
if (counters.length) {
  var counterObs = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !entry.target.dataset.animated) {
        entry.target.dataset.animated = 'true';
        animateCounter(entry.target, parseInt(entry.target.dataset.target));
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(function(el) { counterObs.observe(el); });
}

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(function(a) {
  a.addEventListener('click', function(e) {
    var target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

// ===== ACCORDION (visual steps) =====
document.querySelectorAll('.accordion-item').forEach(function(item) {
  var hdr = item.querySelector('.accordion-header');
  if (!hdr) return;
  hdr.addEventListener('click', function() {
    var isOpen = item.classList.contains('open');
    document.querySelectorAll('.accordion-item.open').forEach(function(i) { i.classList.remove('open'); });
    if (!isOpen) item.classList.add('open');
  });
});

// ===== CAROUSEL with progress bar + caption activation =====
function initCarousel(carouselEl) {
  if (!carouselEl) return;
  var track = carouselEl.querySelector('.carousel-track');
  var slides = carouselEl.querySelectorAll('.carousel-slide');
  var prevBtn = carouselEl.querySelector('.carousel-btn.prev');
  var nextBtn = carouselEl.querySelector('.carousel-btn.next');
  var dots = carouselEl.querySelectorAll('.carousel-dot');
  var progress = carouselEl.querySelector('.carousel-progress');
  var current = 0;
  var total = slides.length;
  var autoTimer, progressTimer;
  var INTERVAL = 4500;

  function resetProgress() {
    if (!progress) return;
    progress.style.transition = 'none';
    progress.style.width = '0%';
    // force reflow
    progress.offsetWidth;
    progress.style.transition = 'width ' + INTERVAL + 'ms linear';
    progress.style.width = '100%';
  }

  function goTo(idx) {
    slides[current].classList.remove('active');
    current = ((idx % total) + total) % total;
    track.style.transform = 'translateX(-' + (current * 100) + '%)';
    slides[current].classList.add('active');
    dots.forEach(function(d, i) {
      d.classList.toggle('active', i === current);
    });
    resetProgress();
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(function() { goTo(current + 1); }, INTERVAL);
  }

  function stopAuto() {
    clearInterval(autoTimer);
    if (progress) { progress.style.transition = 'none'; progress.style.width = '0%'; }
  }

  if (prevBtn) prevBtn.addEventListener('click', function() { stopAuto(); goTo(current - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', function() { stopAuto(); goTo(current + 1); startAuto(); });
  dots.forEach(function(dot, i) {
    dot.addEventListener('click', function() { stopAuto(); goTo(i); startAuto(); });
  });

  carouselEl.addEventListener('mouseenter', stopAuto);
  carouselEl.addEventListener('mouseleave', startAuto);

  goTo(0);
  startAuto();
}

document.querySelectorAll('.about-carousel').forEach(initCarousel);

// ===== GALLERY LIGHTBOX =====
document.querySelectorAll('.gallery-item').forEach(function(item) {
  item.addEventListener('click', function() {
    var img = item.querySelector('img');
    if (!img) return;
    var overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:9999;display:flex;align-items:center;justify-content:center;cursor:zoom-out;';
    var clone = document.createElement('img');
    clone.src = img.src;
    clone.style.cssText = 'max-width:92vw;max-height:88vh;border-radius:12px;object-fit:contain;';
    overlay.appendChild(clone);
    overlay.addEventListener('click', function() { overlay.remove(); });
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', esc); }
    });
    document.body.appendChild(overlay);
  });
});
