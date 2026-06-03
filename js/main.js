/**
 * Main Portfolio Logic Module
 * Controls preloader, typing loop, navigation updates, element counters, card filtering, modals, and contact form validations.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Execute components
  runPreloader();
  initMobileMenu();
  initStickyHeader();
  initTypingLoop();
  initIntersectionObservers();
  initCategoryFilters();
  initProjectFilters();
  initCertificatesModal();
  initContactForm();
  initBackToTop();
});

/* --- PRELOADER & LOADING BAR PROGRESS --- */
function runPreloader() {
  const loaderBar = document.getElementById('loader-progress');
  const loaderText = document.getElementById('loader-text');
  const preloader = document.getElementById('preloader');
  
  if (!loaderBar || !loaderText || !preloader) return;

  // Prevent scrolling on loading screen
  document.body.style.overflow = 'hidden';

  let progress = 0;
  const speed = 20; // Lower is faster

  const loadingInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 4) + 1;
    
    if (progress >= 100) {
      progress = 100;
      clearInterval(loadingInterval);
      
      // Update visual labels
      loaderBar.style.width = '100%';
      loaderText.innerText = 'Loading 100%';
      
      // End Loading Screen
      setTimeout(() => {
        preloader.classList.add('fade-out');
        document.body.style.overflow = 'auto';
        
        // Trigger reveal animations for Hero Section
        const heroElements = document.querySelectorAll('.hero .reveal-left, .hero .reveal-right');
        heroElements.forEach(el => el.classList.add('active'));
      }, 500);
    } else {
      loaderBar.style.width = `${progress}%`;
      loaderText.innerText = `Loading ${progress}%`;
    }
  }, speed);
}

/* --- HERO TYPING LOOP ANIMATION --- */
function initTypingLoop() {
  const textEl = document.getElementById('typed-text');
  if (!textEl) return;

  const phrases = [
    "Full Stack Developer",
    "MERN Stack Developer",
    "Java Developer",
    "Node.js Expert",
    "JavaScript Specialist",
    "Problem Solver"
  ];
  
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 100;

  function type() {
    const currentPhrase = phrases[phraseIndex];
    
    if (isDeleting) {
      // Remove characters
      textEl.innerText = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 40; // Speeds up deleting
    } else {
      // Add characters
      textEl.innerText = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 100; // Normal typing speed
    }

    // Checking typing states
    if (!isDeleting && charIndex === currentPhrase.length) {
      // Pause at full phrase
      typeSpeed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      // Cycle to next title
      phraseIndex = (phraseIndex + 1) % phrases.length;
      typeSpeed = 500;
    }

    setTimeout(type, typeSpeed);
  }

  // Delay starting typing loop slightly for preloader fade-out
  setTimeout(type, 1800);
}

/* --- MOBILE HAMBURGER MENU DRAWER --- */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger-menu');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!hamburger || !navMenu) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  // Close when clicking any nav link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });
}

/* --- STICKY NAV HEADER ON SCROLL --- */
function initStickyHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/* --- INTERSECTION OBSERVER REVEALS & ACTIVE TABS --- */
function initIntersectionObservers() {
  // 1. Scroll-triggered animations
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-container');
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        
        // Trigger specific sub-animations
        if (entry.target.classList.contains('stagger-container')) {
          // If skill grid, animate progress bars
          const progressBars = entry.target.querySelectorAll('.skill-progress');
          progressBars.forEach(bar => {
            const percent = bar.getAttribute('data-percent');
            bar.style.width = `${percent}%`;
          });
        }
        
        // If containing metrics stats, start counting
        const counters = entry.target.querySelectorAll('.count-up');
        counters.forEach(counter => animateCounter(counter));

        // Stop observing once activated
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // 2. Active Menu Section Tracker
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const activeId = entry.target.getAttribute('id');
        
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${activeId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, {
    threshold: 0.5,
    rootMargin: '-80px 0px -50% 0px'
  });

  sections.forEach(sec => sectionObserver.observe(sec));
}

/* --- COUNTER INTERPOLATION (METRICS CARD) --- */
function animateCounter(counter) {
  const target = +counter.getAttribute('data-target');
  const duration = 1500; // 1.5 seconds count duration
  const start = 0;
  const startTime = performance.now();

  function updateCount(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease-out calculation
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const currentValue = Math.floor(start + easeProgress * (target - start));
    
    // Set formatted number
    counter.innerText = currentValue;

    if (progress < 1) {
      requestAnimationFrame(updateCount);
    } else {
      counter.innerText = target;
    }
  }

  requestAnimationFrame(updateCount);
}

/* --- SKILLS GRID FILTER SYSTEM --- */
function initCategoryFilters() {
  const filterBtns = document.querySelectorAll('.skills-filters [data-filter]');
  const skillCards = document.querySelectorAll('.skill-card');

  if (filterBtns.length === 0 || skillCards.length === 0) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active states
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      skillCards.forEach(card => {
        const categories = card.getAttribute('data-category').split(',');
        
        if (filter === 'all' || categories.includes(filter)) {
          card.style.display = 'block';
          // Stagger card reveals
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
            const bar = card.querySelector('.skill-progress');
            if (bar) bar.style.width = `${bar.getAttribute('data-percent')}%`;
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.8)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

/* --- PROJECT GRID FILTER SYSTEM --- */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('[data-proj-filter]');
  const projectCards = document.querySelectorAll('.project-card');

  if (filterBtns.length === 0 || projectCards.length === 0) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-proj-filter');

      projectCards.forEach(card => {
        const categories = card.getAttribute('data-proj-category').split(',');
        
        if (filter === 'all' || categories.includes(filter)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.8)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

/* --- CERTIFICATION PREVIEW MODAL GALLERY --- */
function initCertificatesModal() {
  const modal = document.getElementById('cert-modal');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalClose = document.getElementById('modal-close');
  const modalDownload = document.getElementById('modal-download-btn');
  const previewBtns = document.querySelectorAll('.cert-btn-preview');

  if (!modal || !previewBtns) return;

  previewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-cert-name');
      const imgSrc = btn.getAttribute('data-img-src');
      
      // Populate modal image and name details
      modalImg.src = imgSrc;
      modalTitle.innerText = name;
      modalDownload.href = imgSrc;
      
      // Reveal modal
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  // Close triggers
  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
  }

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Escape key close listener
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

/* --- CONTACT FORM FIELD VALIDATION --- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const successOverlay = document.getElementById('form-success-overlay');

  if (!form) return;

  const inputs = {
    name: {
      el: document.getElementById('contact-name'),
      group: document.getElementById('group-name'),
      validate() {
        const val = this.el.value.trim();
        return val.length >= 2;
      }
    },
    email: {
      el: document.getElementById('contact-email'),
      group: document.getElementById('group-email'),
      validate() {
        const val = this.el.value.trim();
        // Regex testing RFC 5322 compliant emails
        const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
        return emailRegex.test(val);
      }
    },
    message: {
      el: document.getElementById('contact-message'),
      group: document.getElementById('group-message'),
      validate() {
        const val = this.el.value.trim();
        return val.length >= 10;
      }
    }
  };

  // Add blur listener to clean errors dynamically
  Object.keys(inputs).forEach(key => {
    const input = inputs[key];
    input.el.addEventListener('input', () => {
      if (input.validate()) {
        input.group.classList.remove('error');
        input.group.classList.add('success');
      } else {
        input.group.classList.remove('success');
      }
    });

    input.el.addEventListener('blur', () => {
      if (input.validate()) {
        input.group.classList.remove('error');
        input.group.classList.add('success');
      } else {
        input.group.classList.add('error');
        input.group.classList.remove('success');
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    let isAllValid = true;

    // Validate fields
    Object.keys(inputs).forEach(key => {
      const input = inputs[key];
      if (!input.validate()) {
        input.group.classList.add('error');
        input.group.classList.remove('success');
        isAllValid = false;
      } else {
        input.group.classList.remove('error');
        input.group.classList.add('success');
      }
    });

    if (isAllValid) {
      const submitBtn = document.getElementById('btn-submit-contact');
      const originalBtnText = submitBtn.innerHTML;
      
      // Loading state on button
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending...';

      // Mocking submission delay
      setTimeout(() => {
        // Success state
        successOverlay.classList.add('active');
        form.reset();
        
        // Reset validation classes
        Object.keys(inputs).forEach(key => {
          inputs[key].group.classList.remove('success', 'error');
        });

        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;

        // Dismiss success overlay after a delay
        setTimeout(() => {
          successOverlay.classList.remove('active');
        }, 5000);

      }, 1500);
    }
  });
}

/* --- BACK TO TOP NAVIGATION BUTTON --- */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}
