/* ==========================================================================
   KAMFED ENGINEERING COMPANY LIMITED — MAIN SCRIPT
   --------------------------------------------------------------------------
   Everything here is plain vanilla JavaScript (no libraries/frameworks),
   split into small, clearly-labeled functions so it's easy to find and
   edit later. Sections:
     1. Mobile navigation toggle
     2. Active nav link highlighting on scroll
     3. Scroll-reveal animation (IntersectionObserver)
     4. Projects section: Ongoing / Completed filter tabs
     5. Gallery lightbox
     6. Contact form validation
     7. Footer current year
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  initMobileNav();
  initActiveNavHighlight();
  initScrollReveal();
  initProjectFilters();
  initGalleryLightbox();
  initContactForm();
  initFooterYear();
});

/* --------------------------------------------------------------------------
   1. MOBILE NAVIGATION TOGGLE
   -------------------------------------------------------------------------- */
function initMobileNav() {
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');

  if (!toggle || !links) return;

  toggle.addEventListener('click', function () {
    var isOpen = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close the mobile menu whenever a link inside it is clicked
  links.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   2. ACTIVE NAV LINK HIGHLIGHTING
   Highlights the nav link for whichever section is currently in view.
   -------------------------------------------------------------------------- */
function initActiveNavHighlight() {
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  if (!sections.length || !navLinks.length) return;

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );

  sections.forEach(function (section) {
    observer.observe(section);
  });
}

/* --------------------------------------------------------------------------
   3. SCROLL-REVEAL ANIMATION
   Adds a subtle one-time fade-in-up to any element with class "reveal"
   as it enters the viewport. Kept intentionally minimal per the brief
   (no heavy or repeated animation).
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  var revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  var observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealEls.forEach(function (el) {
    observer.observe(el);
  });
}

/* --------------------------------------------------------------------------
   4. PROJECTS FILTER TABS (Ongoing / Completed / All)
   -------------------------------------------------------------------------- */
function initProjectFilters() {
  var tabs = document.querySelectorAll('.projects-tab');
  var cards = document.querySelectorAll('.project-card');

  if (!tabs.length || !cards.length) return;

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.classList.remove('is-active');
      });
      tab.classList.add('is-active');

      var filter = tab.getAttribute('data-filter');

      cards.forEach(function (card) {
        var matches = filter === 'all' || card.getAttribute('data-status') === filter;
        card.classList.toggle('is-visible', matches);
      });
    });
  });
}

/* --------------------------------------------------------------------------
   5. GALLERY LIGHTBOX
   Simple click-to-enlarge lightbox with previous/next navigation and
   keyboard support (Escape to close, arrow keys to navigate).
   -------------------------------------------------------------------------- */
function initGalleryLightbox() {
  var galleryButtons = document.querySelectorAll('.gallery-item button');
  var lightbox = document.querySelector('.lightbox');

  if (!galleryButtons.length || !lightbox) return;

  var lightboxImg = lightbox.querySelector('img');
  var lightboxCaption = lightbox.querySelector('.lightbox-caption');
  var closeBtn = lightbox.querySelector('.lightbox-close');
  var prevBtn = lightbox.querySelector('.lightbox-prev');
  var nextBtn = lightbox.querySelector('.lightbox-next');

  var images = Array.prototype.map.call(galleryButtons, function (btn) {
    var item = btn.closest('.gallery-item');
    return {
      src: item.querySelector('img').getAttribute('src'),
      caption: item.querySelector('img').getAttribute('alt')
    };
  });

  var currentIndex = 0;

  function openLightbox(index) {
    currentIndex = index;
    updateLightboxImage();
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function updateLightboxImage() {
    lightboxImg.setAttribute('src', images[currentIndex].src);
    lightboxImg.setAttribute('alt', images[currentIndex].caption);
    lightboxCaption.textContent = images[currentIndex].caption;
  }

  function showPrev() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateLightboxImage();
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % images.length;
    updateLightboxImage();
  }

  galleryButtons.forEach(function (btn, index) {
    btn.addEventListener('click', function () {
      openLightbox(index);
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', showPrev);
  nextBtn.addEventListener('click', showNext);

  // Click on the dark overlay (outside the image) also closes it
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  });
}

/* --------------------------------------------------------------------------
   6. CONTACT FORM VALIDATION
   --------------------------------------------------------------------------
   NOTE FOR WHOEVER MAINTAINS THIS SITE:
   A plain HTML/CSS/JS site cannot send an email by itself — there is no
   server behind this form yet. This script only validates the fields and
   shows a friendly confirmation message. To actually deliver messages,
   connect the <form> to a form backend such as Formspree, Getform, or a
   simple PHP/Node mail script, and point the "action" attribute (or the
   fetch() call below) at that endpoint. Until then, the form note beneath
   the form gives visitors the direct email address as a fallback.
   -------------------------------------------------------------------------- */
function initContactForm() {
  var form = document.querySelector('.contact-form');
  if (!form) return;

  var statusEl = form.querySelector('.form-status');

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var isValid = true;
    var fields = [
      { name: 'name', label: 'full name' },
      { name: 'email', label: 'email address' },
      { name: 'phone', label: 'phone number' },
      { name: 'subject', label: 'subject' },
      { name: 'message', label: 'message' }
    ];

    fields.forEach(function (field) {
      var input = form.querySelector('[name="' + field.name + '"]');
      var group = input.closest('.form-group');
      var value = input.value.trim();
      var fieldValid = true;

      if (value === '') {
        fieldValid = false;
      }

      if (field.name === 'email' && value !== '') {
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        fieldValid = emailPattern.test(value);
      }

      group.classList.toggle('has-error', !fieldValid);
      if (!fieldValid) isValid = false;
    });

    if (!isValid) {
      statusEl.classList.remove('is-success');
      statusEl.style.display = 'none';
      return;
    }

    // ---- Wire your form backend here (see note above) ----
    // Example once you have a real endpoint:
    // fetch('https://your-form-endpoint.example.com', {
    //   method: 'POST',
    //   body: new FormData(form)
    // });

    statusEl.textContent = 'Thank you — your message has been received. Our team will get back to you shortly.';
    statusEl.classList.add('is-success');
    form.reset();
  });
}

/* --------------------------------------------------------------------------
   7. FOOTER CURRENT YEAR
   -------------------------------------------------------------------------- */
function initFooterYear() {
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}
