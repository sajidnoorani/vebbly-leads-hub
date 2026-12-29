document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('menuBtn');
  const navLinks = document.getElementById('navLinks');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  // Smooth scroll reveal animations
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  // Quote form -> WhatsApp
  const quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('qName').value.trim();
      const phone = document.getElementById('qPhone').value.trim();
      const product = document.getElementById('qProduct').value;
      const qty = document.getElementById('qQty').value.trim();
      const notes = document.getElementById('qNotes').value.trim();

      const msg = [
        'Hello Boxit Packaging,',
        '',
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Product: ${product}`,
        qty ? `Quantity / Size: ${qty}` : '',
        notes ? `Details: ${notes}` : '',
        '',
        'Please share pricing and delivery timeline.'
      ].filter(Boolean).join('\n');

      const waUrl = `https://api.whatsapp.com/send?phone=919967881994&text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }
});
