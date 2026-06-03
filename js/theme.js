/**
 * Theme Engine
 * Manages light/dark mode preference detection, persistence, and transitions.
 */

(function () {
  // Check local storage or system preference
  const savedTheme = localStorage.getItem('portfolio-theme');
  let theme = 'dark'; // Default theme

  if (savedTheme) {
    theme = savedTheme;
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    theme = 'light';
  }

  // Set the attribute on the html element
  document.documentElement.setAttribute('data-theme', theme);
  if (theme === 'light') {
    document.documentElement.classList.add('light-theme');
  } else {
    document.documentElement.classList.remove('light-theme');
  }
})();

// Toggle theme function exported globally
window.togglePortfolioTheme = function () {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

  document.documentElement.setAttribute('data-theme', newTheme);
  
  if (newTheme === 'light') {
    document.documentElement.classList.add('light-theme');
    document.body.classList.add('light-theme');
  } else {
    document.documentElement.classList.remove('light-theme');
    document.body.classList.remove('light-theme');
  }

  localStorage.setItem('portfolio-theme', newTheme);
  return newTheme;
};
