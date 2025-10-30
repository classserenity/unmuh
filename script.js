// script.js
// All interaction: hamburger toggle, read-more toggles, and active nav highlight.
// Use vanilla JS and accessible attributes.

// ========== Helpers ==========
const qs = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// ========== Hamburger menu (mobile) ==========
const hamburger = qs('#hamburger');
const primaryNav = qs('#primary-nav');

function toggleMenu(open) {
  const isOpen = typeof open === 'boolean' ? open : hamburger.getAttribute('aria-expanded') === 'true' ? false : true;
  hamburger.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) {
    primaryNav.style.display = 'block';
  } else {
    primaryNav.style.display = '';
  }
}

if (hamburger) {
  hamburger.addEventListener('click', () => toggleMenu());
  // close menu via Esc
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleMenu(false);
  });
}

// Ensure nav shows on resize for desktop
window.addEventListener('resize', () => {
  if (window.innerWidth >= 768) {
    primaryNav.style.display = 'block';
    hamburger && hamburger.setAttribute('aria-expanded', 'false');
  } else {
    primaryNav.style.display = '';
  }
});

// ========== Read more toggles for posts ==========
qsa('.read-more').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const targetId = btn.getAttribute('data-target');
    const el = qs('#' + targetId);
    if (!el) return;

    const isHidden = el.hasAttribute('hidden');
    // Toggle aria-expanded
    btn.setAttribute('aria-expanded', String(!isHidden));

    if (isHidden) {
      el.removeAttribute('hidden');
      // smooth scroll to expanded content
      setTimeout(() => el.scrollIntoView({behavior:'smooth', block:'nearest'}), 100);
    } else {
      el.setAttribute('hidden', '');
    }
  });

  // keyboard: Enter/Space already handled by button native behavior
});

// Example: Edit button visual only (no actual editing)
// Provide a small accessible feedback
qsa('.edit-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.textContent = 'Mode Edit (visual)';
    btn.setAttribute('aria-pressed','true');
    setTimeout(() => {
      btn.textContent = 'Edit';
      btn.removeAttribute('aria-pressed');
    }, 1600);
  });
});

// ========== Active menu highlight on scroll ==========
// Map nav links to sections
const navLinks = qsa('.nav-link');
const sections = navLinks
  .map(l => {
    const target = l.getAttribute('href')?.replace('#','');
    return { link: l, section: target ? qs('#' + target) : null };
  })
  .filter(i => i.section);

// Intersection Observer to set active class
if ('IntersectionObserver' in window) {
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50% 0px', // trigger when section reaches middle
    threshold: 0
  };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.id;
      const matched = navLinks.find(a => a.getAttribute('href') === '#' + id);
      if (entry.isIntersecting) {
        navLinks.forEach(n => n.classList.remove('active'));
        matched && matched.classList.add('active');
      }
    });
  }, observerOptions);

  sections.forEach(s => observer.observe(s.section));
} else {
  // Fallback: on scroll, compute nearest section
  window.addEventListener('scroll', () => {
    let current = sections[0];
    const mid = window.scrollY + (window.innerHeight / 2);
    sections.forEach(s => {
      const rect = s.section.getBoundingClientRect();
      const top = window.scrollY + rect.top;
      if (top <= mid) current = s;
    });
    navLinks.forEach(n => n.classList.remove('active'));
    current && current.link.classList.add('active');
  });
}

// Smooth scroll behavior when clicking nav links
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    // close mobile menu when clicking
    if (window.innerWidth < 768) toggleMenu(false);
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    const target = qs(href);
    if (target) target.scrollIntoView({behavior:'smooth', block:'start'});
    // update URL hash without jumping
    history.replaceState(null, '', href);
  });
});

// ========== Accessibility improvements ==========
// Provide focus-visible style fallback for keyboard users
// (already handled in CSS with :focus). Ensure that images/alt present (HTML side).

// Ensure all buttons and links are keyboard accessible (native semantics used).

// End of script
