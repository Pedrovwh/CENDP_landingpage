// WhatsApp do Centro de Estudos em formato internacional.
const WHATSAPP_NUMBER = '5518996104125';

const whatsappMessageLinks = document.querySelectorAll('a[href*="wa.me"]');
whatsappMessageLinks.forEach(link => {
  link.href = `https://wa.me/${WHATSAPP_NUMBER}`;
});

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
  document.getElementById('back-to-top').classList.toggle('show', window.scrollY > 500);
});

function setMenuOpen(open) {
  mainNav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', open);
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

menuToggle.addEventListener('click', () => {
  setMenuOpen(!mainNav.classList.contains('open'));
});
document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));

const galleryFilters = document.querySelectorAll('[data-gallery-filter]');
const galleryItems = document.querySelectorAll('[data-gallery-category]');
const galleryTrack = document.getElementById('photo-gallery');
const galleryPrevious = document.querySelector('[data-gallery-previous]');
const galleryNext = document.querySelector('[data-gallery-next]');
const galleryStatus = document.querySelector('.gallery-carousel-status');

function updateGalleryCarousel() {
  const visibleItems = [...galleryItems].filter(item => !item.hidden);
  const trackLeft = galleryTrack.getBoundingClientRect().left;
  const currentIndex = visibleItems.reduce((closestIndex, item, index) => {
    const itemLeft = item.getBoundingClientRect().left - trackLeft + galleryTrack.scrollLeft;
    const closestItemLeft = visibleItems[closestIndex].getBoundingClientRect().left - trackLeft + galleryTrack.scrollLeft;
    return Math.abs(itemLeft - galleryTrack.scrollLeft) < Math.abs(closestItemLeft - galleryTrack.scrollLeft)
      ? index
      : closestIndex;
  }, 0);

  galleryStatus.textContent = visibleItems.length ? `Foto ${currentIndex + 1} de ${visibleItems.length}` : '';
  galleryPrevious.disabled = galleryTrack.scrollLeft <= 1;
  galleryNext.disabled = galleryTrack.scrollLeft + galleryTrack.clientWidth >= galleryTrack.scrollWidth - 1;
}

function scrollGallery(direction) {
  const visibleItems = [...galleryItems].filter(item => !item.hidden);
  const itemWidth = visibleItems[0]?.getBoundingClientRect().width || galleryTrack.clientWidth;
  const gap = parseFloat(getComputedStyle(galleryTrack).gap) || 0;
  galleryTrack.scrollBy({ left: direction * (itemWidth + gap), behavior: 'smooth' });
}

galleryFilters.forEach(button => {
  const category = button.dataset.galleryFilter;
  const hasPhotos = category === 'all' || [...galleryItems].some(item => item.dataset.galleryCategory === category);
  button.hidden = !hasPhotos;
});

galleryFilters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.galleryFilter;
  galleryFilters.forEach(filter => {
    const selected = filter === button;
    filter.classList.toggle('active', selected);
    filter.setAttribute('aria-pressed', selected);
  });
  galleryItems.forEach(item => {
    item.hidden = category !== 'all' && item.dataset.galleryCategory !== category;
  });
  galleryTrack.scrollTo({ left: 0 });
  updateGalleryCarousel();
}));

galleryPrevious.addEventListener('click', () => scrollGallery(-1));
galleryNext.addEventListener('click', () => scrollGallery(1));
galleryTrack.addEventListener('scroll', updateGalleryCarousel, { passive: true });
window.addEventListener('resize', updateGalleryCarousel);
updateGalleryCarousel();

const galleryModal = document.getElementById('gallery-modal');
const galleryModalImage = galleryModal.querySelector('.gallery-modal-image');
const galleryModalKicker = galleryModal.querySelector('.gallery-modal-kicker');
const galleryModalTitle = galleryModal.querySelector('#gallery-modal-title');
const galleryModalDescription = galleryModal.querySelector('.gallery-modal-description');
const galleryModalClose = galleryModal.querySelector('.gallery-modal-close');
let galleryModalOpener;

function openGalleryModal(item) {
  const image = item.querySelector('img');
  const caption = item.querySelector('figcaption');
  const kicker = caption.querySelector('span').textContent.trim();
  const title = [...caption.childNodes].filter(node => node.nodeType === Node.TEXT_NODE)
    .map(node => node.textContent.trim()).join(' ').trim();

  galleryModalOpener = item;
  galleryModalImage.src = image.currentSrc || image.src;
  galleryModalImage.alt = image.alt;
  galleryModalImage.style.objectPosition = getComputedStyle(image).objectPosition;
  galleryModalKicker.textContent = kicker;
  galleryModalTitle.textContent = title;
  galleryModalDescription.textContent = image.alt;
  galleryModal.classList.add('open');
  galleryModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  galleryModalClose.focus();
}

function closeGalleryModal() {
  galleryModal.classList.remove('open');
  galleryModal.setAttribute('aria-hidden', 'true');
  galleryModalImage.removeAttribute('src');
  document.body.style.overflow = '';
  galleryModalOpener?.focus();
}

galleryItems.forEach(item => {
  const caption = item.querySelector('figcaption');
  const label = caption.textContent.replace(/\s+/g, ' ').trim();
  item.setAttribute('role', 'button');
  item.setAttribute('tabindex', '0');
  item.setAttribute('aria-haspopup', 'dialog');
  item.setAttribute('aria-label', `Abrir foto: ${label}`);
  item.addEventListener('click', () => openGalleryModal(item));
  item.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openGalleryModal(item);
    }
  });
});

galleryModal.querySelectorAll('[data-close-gallery-modal]').forEach(element => {
  element.addEventListener('click', closeGalleryModal);
});

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) entry.target.classList.add('visible');
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

document.querySelectorAll('.course-card').forEach(card => card.addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('[name="course"]').value = card.dataset.course;
  document.getElementById('contato').scrollIntoView({ behavior: 'smooth' });
}));

const form = document.getElementById('contact-form');
form.addEventListener('submit', event => {
  event.preventDefault();
  let valid = true;
  form.querySelectorAll('[required]').forEach(field => {
    const label = field.closest('label');
    const error = label.querySelector('.field-error');
    const empty = field.type === 'checkbox' ? !field.checked : !field.value.trim();
    const badEmail = field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
    label.classList.toggle('invalid', empty || badEmail);
    error.textContent = empty ? (field.type === 'checkbox' ? 'É necessário concordar com os termos.' : 'Preencha este campo.') : (badEmail ? 'Digite um e-mail válido.' : '');
    if (empty || badEmail) valid = false;
  });
  const feedback = form.querySelector('.form-feedback');
  feedback.className = 'form-feedback';
  if (!valid) { feedback.textContent = 'Confira os campos destacados.'; feedback.classList.add('error'); return; }
  const formData = new FormData(form);
  const message = [
    'Olá! Gostaria de saber mais sobre os cursos do Centro de Estudos Profª Natalia de Paula.',
    '',
    `Nome: ${formData.get('name')}`,
    `E-mail: ${formData.get('email')}`,
    `Telefone: ${formData.get('phone')}`,
    `Curso de interesse: ${formData.get('course')}`,
    `Mensagem: ${formData.get('message') || 'Não informada.'}`
  ].join('\n');

  feedback.textContent = 'Abrindo o WhatsApp com sua mensagem...';
  feedback.classList.add('success');
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});

document.getElementById('current-year').textContent = new Date().getFullYear();
document.getElementById('back-to-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

const privacyModal = document.getElementById('politica-privacidade');
const privacyOpeners = document.querySelectorAll('a[href="#politica-privacidade"]');
const privacyClosers = privacyModal.querySelectorAll('[data-close-privacy]');

function openPrivacyModal(event) {
  event.preventDefault();
  privacyModal.classList.add('open');
  privacyModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  privacyModal.querySelector('.privacy-modal-close').focus();
}

function closePrivacyModal() {
  privacyModal.classList.remove('open');
  privacyModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

privacyOpeners.forEach(link => link.addEventListener('click', openPrivacyModal));
privacyClosers.forEach(element => element.addEventListener('click', closePrivacyModal));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && privacyModal.classList.contains('open')) closePrivacyModal();
  if (event.key === 'Escape' && galleryModal.classList.contains('open')) closeGalleryModal();
});
