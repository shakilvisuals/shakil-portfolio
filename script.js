const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

const closeMenu = () => {
  if (!nav || !toggle) return;
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
};

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  document.querySelectorAll('.nav a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      closeMenu();
    }
  });
}

// =====================================
// SCROLL REVEALS
// =====================================
const revealTargets = document.querySelectorAll(
  '.section-heading, .project, .about-content, .skills, .contact-section h2, .project-meta, .project-next'
);

if (revealTargets.length) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealTargets.forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }
}

// =====================================
// MAGNETIC CUSTOM CURSOR (DESKTOP)
// =====================================
const cursor = document.querySelector('.cursor');
const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (cursor && supportsFinePointer && !reducedMotion) {
  document.body.classList.add('has-custom-cursor');

  let mouseX = -100;
  let mouseY = -100;
  let currentX = -100;
  let currentY = -100;
  let magneticTarget = null;
  let rafId = null;

  const setCursorAccent = (color) => {
    cursor.style.setProperty('--cursor-accent', color || '#c6f36a');
  };

  window.addEventListener(
    'mousemove',
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      const projectCard = e.target.closest('.project[data-project]');
      const nextLink = e.target.closest('.project-next');
      const interactive = e.target.closest('a, button');

      cursor.classList.toggle('is-project', Boolean(projectCard));
      cursor.classList.toggle('is-link', Boolean(interactive && !projectCard));

      if (projectCard) {
        setCursorAccent(projectCard.dataset.accent);
      } else if (nextLink) {
        const accent = getComputedStyle(nextLink).getPropertyValue('--next-accent').trim();
        setCursorAccent(accent);
      } else {
        setCursorAccent('#c6f36a');
      }

      magneticTarget =
        interactive && !projectCard && interactive.offsetWidth < 260 ? interactive : null;
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    document.body.classList.remove('has-custom-cursor');
  });

  document.addEventListener('mouseenter', () => {
    document.body.classList.add('has-custom-cursor');
  });

  function tickCursor() {
    let targetX = mouseX;
    let targetY = mouseY;

    if (magneticTarget) {
      const rect = magneticTarget.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      targetX = mouseX + (centerX - mouseX) * 0.22;
      targetY = mouseY + (centerY - mouseY) * 0.22;
    }

    currentX += (targetX - currentX) * 0.16;
    currentY += (targetY - currentY) * 0.16;
    cursor.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
    rafId = requestAnimationFrame(tickCursor);
  }

  rafId = requestAnimationFrame(tickCursor);

  window.addEventListener('pagehide', () => {
    if (rafId) cancelAnimationFrame(rafId);
  });
}

// =====================================
// BOTTOM SCROLL PROGRESS BAR
// =====================================
const progressBar = document.createElement('div');
progressBar.className = 'scroll-progress';
progressBar.setAttribute('aria-hidden', 'true');
document.body.appendChild(progressBar);

let scrollRafId = null;

function updateProgressBar() {
  scrollRafId = null;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
  progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
}

function scheduleProgressUpdate() {
  if (!scrollRafId) {
    scrollRafId = requestAnimationFrame(updateProgressBar);
  }
}

window.addEventListener('scroll', scheduleProgressUpdate, { passive: true });
window.addEventListener('resize', scheduleProgressUpdate, { passive: true });
updateProgressBar();
