document.addEventListener('DOMContentLoaded', () => {
  // ===== CONFIG =====
  // TODO: Replace with your Telegram Bot token and chat ID
  const TELEGRAM_BOT_TOKEN = 'YOUR_BOT_TOKEN';
  const TELEGRAM_CHAT_ID = 'YOUR_CHAT_ID';

  // ===== ELEMENTS =====
  const header = document.getElementById('header');
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const modal = document.getElementById('modal');
  const floatingBar = document.getElementById('floating-bar');
  const heroSection = document.getElementById('hero');
  const mapContainer = document.getElementById('map-container');
  const mapPlaceholder = document.getElementById('map-placeholder');

  // ===== HEADER SCROLL EFFECT =====
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    header.classList.toggle('scrolled', scrollY > 50);
    lastScroll = scrollY;
  }, { passive: true });

  // ===== BURGER MENU =====
  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    nav.classList.toggle('open');
    document.body.classList.toggle('no-scroll');
  });

  // Close mobile menu on link click
  nav.querySelectorAll('.header__link').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      nav.classList.remove('open');
      document.body.classList.remove('no-scroll');
    });
  });

  // ===== SMOOTH SCROLL =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ===== ACTIVE NAV HIGHLIGHTING =====
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.header__link');

  const observerNav = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-30% 0px -70% 0px' });

  sections.forEach(section => observerNav.observe(section));

  // ===== MODAL =====
  function openModal() {
    modal.hidden = false;
    requestAnimationFrame(() => {
      modal.classList.add('open');
      document.body.classList.add('no-scroll');
    });
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.classList.remove('no-scroll');
    setTimeout(() => { modal.hidden = true; }, 300);
  }

  document.querySelectorAll('[data-modal="open"]').forEach(btn => {
    btn.addEventListener('click', openModal);
  });

  document.querySelectorAll('[data-modal="close"]').forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  // Service cards open modal too
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('click', openModal);
  });

  // ===== FLOATING BAR =====
  const floatingObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) {
        floatingBar.hidden = false;
        requestAnimationFrame(() => floatingBar.classList.add('visible'));
      } else {
        floatingBar.classList.remove('visible');
        setTimeout(() => { floatingBar.hidden = true; }, 300);
      }
    });
  }, { threshold: 0 });

  floatingObserver.observe(heroSection);

  // ===== PHONE MASK =====
  function applyPhoneMask(input) {
    input.addEventListener('input', (e) => {
      let value = input.value.replace(/\D/g, '');

      // Ensure it starts with 7
      if (value.length > 0 && value[0] !== '7') {
        if (value[0] === '8') {
          value = '7' + value.slice(1);
        } else {
          value = '7' + value;
        }
      }

      let formatted = '';
      if (value.length > 0) formatted = '+7';
      if (value.length > 1) formatted += ' (' + value.slice(1, 4);
      if (value.length > 4) formatted += ') ' + value.slice(4, 7);
      if (value.length > 7) formatted += '-' + value.slice(7, 9);
      if (value.length > 9) formatted += '-' + value.slice(9, 11);

      input.value = formatted;
    });

    input.addEventListener('focus', () => {
      if (!input.value) input.value = '+7';
    });

    input.addEventListener('blur', () => {
      if (input.value === '+7') input.value = '';
    });

    // Prevent non-numeric input
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab' ||
          e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.ctrlKey || e.metaKey) {
        return;
      }
      if (!/\d/.test(e.key)) {
        e.preventDefault();
      }
    });
  }

  document.querySelectorAll('.input--phone').forEach(applyPhoneMask);

  // ===== FORM VALIDATION & SUBMISSION =====
  function validateForm(form) {
    const name = form.querySelector('[name="name"]');
    const phone = form.querySelector('[name="phone"]');
    let valid = true;

    // Clear previous errors
    form.querySelectorAll('.input').forEach(i => i.classList.remove('error'));

    if (!name.value.trim() || name.value.trim().length < 2) {
      name.classList.add('error');
      valid = false;
    }

    const phoneDigits = phone.value.replace(/\D/g, '');
    if (phoneDigits.length !== 11) {
      phone.classList.add('error');
      valid = false;
    }

    return valid;
  }

  function getFormData(form) {
    const formData = new FormData(form);
    const data = {};
    for (const [key, value] of formData.entries()) {
      data[key] = value;
    }
    return data;
  }

  function formatTelegramMessage(data) {
    const serviceLabels = {
      facades: 'Покраска фасадов',
      interior: 'Покраска помещений',
      industrial: 'Промышленная покраска',
      other: 'Другое'
    };

    let message = `🔔 Новая заявка с сайта prokraska.kz\n\n`;
    message += `👤 Имя: ${data.name}\n`;
    message += `📞 Телефон: ${data.phone}\n`;
    if (data.service) {
      message += `🔧 Тип работ: ${serviceLabels[data.service] || data.service}\n`;
    }
    if (data.comment) {
      message += `💬 Комментарий: ${data.comment}\n`;
    }
    message += `\n⏰ ${new Date().toLocaleString('ru-RU')}`;

    return message;
  }

  async function sendToTelegram(data) {
    // Check honeypot
    if (data.website) return { ok: true };

    const message = formatTelegramMessage(data);

    // Save to localStorage as backup
    const submissions = JSON.parse(localStorage.getItem('prokraska_leads') || '[]');
    submissions.push({ ...data, timestamp: new Date().toISOString() });
    localStorage.setItem('prokraska_leads', JSON.stringify(submissions));

    // If token is not configured, just save locally
    if (TELEGRAM_BOT_TOKEN === 'YOUR_BOT_TOKEN') {
      console.log('Telegram not configured. Lead saved to localStorage:', data);
      return { ok: true };
    }

    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'HTML'
      })
    });

    return response.json();
  }

  function showFormMessage(messageEl, type, text) {
    messageEl.hidden = false;
    messageEl.className = `form-message form-message--${type}`;
    messageEl.textContent = text;
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const messageEl = form.querySelector('.form-message');
    const submitBtn = form.querySelector('[type="submit"]');
    const btnText = submitBtn.querySelector('.btn__text');
    const btnLoader = submitBtn.querySelector('.btn__loader');

    if (!validateForm(form)) return;

    // Loading state
    submitBtn.disabled = true;
    btnText.hidden = true;
    btnLoader.hidden = false;

    try {
      const data = getFormData(form);
      await sendToTelegram(data);

      showFormMessage(messageEl, 'success', 'Спасибо! Мы перезвоним вам в ближайшее время.');
      form.reset();

      // Close modal after success (if in modal)
      if (form.closest('.modal')) {
        setTimeout(closeModal, 2000);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      showFormMessage(messageEl, 'error', 'Произошла ошибка. Позвоните нам: +7 778 884 0306');
    } finally {
      submitBtn.disabled = false;
      btnText.hidden = false;
      btnLoader.hidden = true;
    }
  }

  document.getElementById('modal-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('cta-form').addEventListener('submit', handleFormSubmit);

  // ===== LAZY LOAD MAP =====
  let mapLoaded = false;
  const mapObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !mapLoaded) {
        mapLoaded = true;
        const iframe = document.createElement('iframe');
        iframe.src = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2906.5!2d76.89!3d43.24!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2z0KLQu9C10L3QtNC40LXQstCwIDExMiwg0JDQu9C80LDRgtGL!5e0!3m2!1sru!2skz!4v1';
        iframe.setAttribute('loading', 'lazy');
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
        iframe.title = 'ProKraska на карте — Тлендиева 112, Алматы';

        if (mapPlaceholder) mapPlaceholder.remove();
        mapContainer.appendChild(iframe);
        mapObserver.disconnect();
      }
    });
  }, { rootMargin: '200px' });

  mapObserver.observe(mapContainer);
});