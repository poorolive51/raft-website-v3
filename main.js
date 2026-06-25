// RAFT v2 Interactive JavaScript
document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      mobileToggle.classList.toggle('open');
      navMenu.classList.toggle('open');
      document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
    });
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('open');
        navMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // 2. Active Page Highlighting
  const pageName = window.location.pathname.substring(window.location.pathname.lastIndexOf('/') + 1);
  const links = document.querySelectorAll('.nav-link');
  let matchFound = false;
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (pageName === href || (pageName === '' && href === 'index.html')) {
      link.classList.add('active');
      matchFound = true;
    } else {
      link.classList.remove('active');
    }
  });
  if (!matchFound && links.length > 0) {
    const homeLink = Array.from(links).find(l => l.getAttribute('href') === 'index.html');
    if (homeLink) homeLink.classList.add('active');
  }

  // 3. Scroll Reveal
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { root: null, threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('active'));
  }

  // 4. Contact Form
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      const name = contactForm.querySelector('#name').value;
      const email = contactForm.querySelector('#email').value;
      const subject = contactForm.querySelector('#subject').value;
      const message = contactForm.querySelector('#message').value;
      const formAction = contactForm.getAttribute('action');

      if (formAction && formAction !== '#') {
        submitBtn.innerHTML = 'Sending...';
        submitBtn.disabled = true;
        fetch(formAction, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ name, email, subject, message })
        })
        .then(res => {
          if (res.ok) { contactForm.reset(); showToast('Message sent successfully!'); }
          else { showToast('Something went wrong. Please try emailing us directly.'); }
        })
        .catch(() => showToast('Could not connect. Please email info@raft.org.in'))
        .finally(() => { submitBtn.innerHTML = originalText; submitBtn.disabled = false; });
      } else {
        const mailBody = `Name: ${name}%0AEmail: ${email}%0A%0A${encodeURIComponent(message)}`;
        window.location.href = `mailto:info@raft.org.in?subject=${encodeURIComponent(subject)}&body=${mailBody}`;
        submitBtn.innerHTML = 'Opening email...';
        submitBtn.disabled = true;
        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          showToast('Your email client should open shortly.');
        }, 2000);
      }
    });
  }

  // 5. Form input placeholder
  document.querySelectorAll('.form-input').forEach(input => {
    if (!input.placeholder) input.placeholder = ' ';
  });

  // 6. Hero Carousel
  const slides = document.querySelectorAll('.carousel-slide');
  const indicators = document.querySelectorAll('.indicator');
  if (slides.length > 0 && indicators.length > 0) {
    let currentSlide = 0;
    let slideInterval;
    const showSlide = (index) => {
      slides.forEach(s => s.classList.remove('active'));
      indicators.forEach(i => i.classList.remove('active'));
      slides[index].classList.add('active');
      indicators[index].classList.add('active');
      currentSlide = index;
    };
    const startSlideShow = () => { slideInterval = setInterval(() => showSlide((currentSlide + 1) % slides.length), 5000); };
    const stopSlideShow = () => clearInterval(slideInterval);
    startSlideShow();
    indicators.forEach(ind => {
      ind.addEventListener('click', (e) => {
        stopSlideShow();
        showSlide(parseInt(e.target.getAttribute('data-slide')));
        startSlideShow();
      });
    });
  }
});

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg><span>${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 100);
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 500); }, 4000);
}
