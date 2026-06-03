/**
 * Portfolio Animations Module
 * Handles background particle engine, custom cursors, 3D tilt effects, and GitHub grid population.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize animations
  initCustomCursor();
  initBackgroundParticles();
  initTiltCards();
  initGithubGrid();
  initSpotlightEffect();
});

/* --- CUSTOM CURSOR SYSTEM --- */
function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  const glow = document.getElementById('custom-cursor-glow');
  
  if (!cursor || !glow) return;

  // Track cursor position
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let cursorX = mouseX;
  let cursorY = mouseY;
  let glowX = mouseX;
  let glowY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Smooth cursor follow (interpolation)
  function animateCursor() {
    // Standard cursor
    const cursorSpeed = 0.2;
    cursorX += (mouseX - cursorX) * cursorSpeed;
    cursorY += (mouseY - cursorY) * cursorSpeed;
    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;

    // Glow spotlight
    const glowSpeed = 0.08;
    glowX += (mouseX - glowX) * glowSpeed;
    glowY += (mouseY - glowY) * glowSpeed;
    glow.style.left = `${glowX}px`;
    glow.style.top = `${glowY}px`;

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover states
  const interactables = 'a, button, .skill-card, .project-card, .cert-card, .stat-card, input, textarea, .filter-btn, .social-link';
  
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactables)) {
      cursor.classList.add('cursor-hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactables)) {
      cursor.classList.remove('cursor-hover');
    }
  });
}

/* --- INTERACTIVE BACKGROUND PARTICLES (CANVAS) --- */
function initBackgroundParticles() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationFrameId;

  // Mouse interaction coordinates
  let mouse = {
    x: null,
    y: null,
    radius: 120
  };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Handle Resize
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Particle Blueprint
  class Particle {
    constructor(x, y, directionX, directionY, size, color) {
      this.x = x;
      this.y = y;
      this.directionX = directionX;
      this.directionY = directionY;
      this.size = size;
      this.color = color;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
      ctx.fillStyle = this.color;
      ctx.fill();
    }

    update() {
      // Check boundaries
      if (this.x > canvas.width || this.x < 0) {
        this.directionX = -this.directionX;
      }
      if (this.y > canvas.height || this.y < 0) {
        this.directionY = -this.directionY;
      }

      // Mouse interactive push
      if (mouse.x !== null && mouse.y !== null) {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < mouse.radius + this.size) {
          const force = (mouse.radius - distance) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          
          // Gently push away
          this.x -= Math.cos(angle) * force * 3;
          this.y -= Math.sin(angle) * force * 3;
        }
      }

      // Standard movement
      this.x += this.directionX;
      this.y += this.directionY;
      this.draw();
    }
  }

  function initParticles() {
    particles = [];
    // Adjust density based on screen resolution
    const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 18000), 80);
    
    // Choose particle colors based on active theme
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const color = isLight ? 'rgba(93, 64, 55, 0.12)' : 'rgba(141, 110, 99, 0.18)';

    for (let i = 0; i < particleCount; i++) {
      const size = (Math.random() * 2) + 1;
      const x = Math.random() * (canvas.width - size * 2) + size;
      const y = Math.random() * (canvas.height - size * 2) + size;
      const directionX = (Math.random() * 0.4) - 0.2;
      const directionY = (Math.random() * 0.4) - 0.2;

      particles.push(new Particle(x, y, directionX, directionY, size, color));
    }
  }

  // Draw lines connecting neighboring particles
  function connectParticles() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const connectionColor = isLight ? 'rgba(93, 64, 55, ' : 'rgba(141, 110, 99, ';
    const maxDistance = 140;

    for (let a = 0; a < particles.length; a++) {
      for (let b = a; b < particles.length; b++) {
        let dx = particles[a].x - particles[b].x;
        let dy = particles[a].y - particles[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < maxDistance) {
          // Opacity fades out the further apart they are
          let opacity = (1 - (distance / maxDistance)) * 0.12;
          ctx.strokeStyle = connectionColor + opacity + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }
    }
  }

  function renderLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
    }
    connectParticles();
    animationFrameId = requestAnimationFrame(renderLoop);
  }

  renderLoop();

  // Redraw when theme changes
  const observer = new MutationObserver(() => {
    initParticles();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/* --- 3D PERSPECTIVE TILT CARDS --- */
function initTiltCards() {
  const cards = document.querySelectorAll('.tilt-card');
  if (cards.length === 0) return;

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Max rotation 12deg
      const maxRotate = 10;
      const rotateX = ((centerY - y) / centerY) * maxRotate;
      const rotateY = ((x - centerX) / centerX) * maxRotate;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      card.style.transition = 'transform 0.5s ease';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
}

/* --- DYNAMIC MOCK GITHUB CONTRIBUTION GRAPH --- */
function initGithubGrid() {
  const grid = document.getElementById('contrib-grid');
  if (!grid) return;

  grid.innerHTML = '';
  const totalCells = 53 * 7; // 371 cells (approx 1 year)
  
  // Weights for random distribution (favoring level 0 & 1 for realistic look)
  const levels = [0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 4];

  for (let i = 0; i < totalCells; i++) {
    const cell = document.createElement('div');
    cell.classList.add('contrib-cell');
    
    // Choose random activity level
    const randLevel = levels[Math.floor(Math.random() * levels.length)];
    cell.classList.add(`contrib-level-${randLevel}`);
    
    // Add tooltip detailing fake activity
    const commitCount = randLevel === 0 ? 'No' : randLevel * 2 + Math.floor(Math.random() * 2);
    const date = new Date();
    date.setDate(date.getDate() - (totalCells - i));
    const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    cell.setAttribute('title', `${commitCount} contributions on ${dateString}`);
    grid.appendChild(cell);
  }
}

/* --- SPOTLIGHT GLOW EFFECT ON PROJECTS --- */
function initSpotlightEffect() {
  const projectCards = document.querySelectorAll('.project-card');
  if (projectCards.length === 0) return;

  projectCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Set CSS variables representing coordinates
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}
