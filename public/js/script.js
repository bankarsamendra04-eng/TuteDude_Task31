document.addEventListener('DOMContentLoaded', () => {
  highlightActiveNav();
  setupMobileMenu();
  setupContactForm();
});

function highlightActiveNav() {
  const currentPath = window.location.pathname === '/' ? '/home' : window.location.pathname;
  const navLinks = document.querySelectorAll('.site-nav .nav-link');

  navLinks.forEach((link) => {
    if (link.getAttribute('href') === currentPath) {
      link.classList.add('active');
    }
  });
}

function setupMobileMenu() {
  const toggleBtn = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');

  if (!toggleBtn || !nav) {
    return;
  }

  toggleBtn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

function setupContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');

  if (!form || !feedback) {
    return;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = document.getElementById('visitor-name').value.trim();
    const email = document.getElementById('visitor-email').value.trim();
    const message = document.getElementById('visitor-message').value.trim();

    feedback.classList.remove('error', 'success');

    if (!name || !email || !message) {
      feedback.textContent = 'Please fill in your name, email address, and message.';
      feedback.classList.add('error');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      feedback.textContent = 'Please enter a valid email address.';
      feedback.classList.add('error');
      return;
    }

    feedback.textContent = `Thank you, ${name}. Your inquiry has been noted for our next shift.`;
    feedback.classList.add('success');
    form.reset();
  });
}
