/**
 * Jyoti Traders — Interactive UI & Business Workflow Script
 * Handles navigation, product catalog filtering, quote prefill,
 * FAQ accordion, and interactive B2B inquiry submission.
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initProductCatalog();
  initAccordion();
  initInquiryForm();
});

function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const updateHeader = () => {
    if (window.scrollY > 12) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

function initMobileMenu() {
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const navLinks = document.getElementById('primaryNavLinks');
  if (!toggleBtn || !navLinks) return;

  const setOpen = (isOpen) => {
    navLinks.classList.toggle('open', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  };

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyOpen = navLinks.classList.contains('open');
    setOpen(!isCurrentlyOpen);
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

function initProductCatalog() {
  const catalogGrid = document.getElementById('catalogGrid');
  if (!catalogGrid) return;

  const filterButtons = document.querySelectorAll('.filter-btn');
  const searchInput = document.getElementById('catalogSearch');
  const emptyState = document.getElementById('catalogEmpty');
  const countDisplay = document.getElementById('catalogCount');
  const cards = Array.from(catalogGrid.querySelectorAll('[data-category]'));

  let activeFilter = 'all';
  let searchQuery = '';

  const applyFilters = () => {
    let visibleCount = 0;

    cards.forEach((card) => {
      const category = (card.dataset.category || '').toLowerCase();
      const brand = (card.dataset.brand || '').toLowerCase();
      const text = card.textContent.toLowerCase();

      const matchesCategory = activeFilter === 'all' || category === activeFilter || brand === activeFilter;
      const matchesSearch = !searchQuery || text.includes(searchQuery);

      const isVisible = matchesCategory && matchesSearch;
      card.style.display = isVisible ? 'flex' : 'none';
      if (isVisible) visibleCount += 1;
    });

    if (countDisplay) {
      countDisplay.textContent = `Showing ${visibleCount} of ${cards.length} portfolio lines`;
    }
    if (emptyState) {
      emptyState.classList.toggle('visible', visibleCount === 0);
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = (btn.dataset.filter || 'all').toLowerCase();
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      searchQuery = event.target.value.trim().toLowerCase();
      applyFilters();
    });
  }

  applyFilters();
}

function initAccordion() {
  const triggers = document.querySelectorAll('.accordion-trigger');
  if (!triggers.length) return;

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.accordion-item').forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.accordion-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

function initInquiryForm() {
  const form = document.getElementById('b2bInquiryForm');
  if (!form) return;

  // Prefill brand/service if navigated from Products page
  const params = new URLSearchParams(window.location.search);
  const prefilledBrand = params.get('brand');
  const brandSelect = document.getElementById('brandInterest');
  const messageField = document.getElementById('inquiryMessage');

  if (prefilledBrand && brandSelect) {
    const matchedOption = Array.from(brandSelect.options).find(
      (opt) => opt.value.toLowerCase() === prefilledBrand.toLowerCase()
    );
    if (matchedOption) {
      brandSelect.value = matchedOption.value;
    }
    if (messageField && !messageField.value.trim()) {
      messageField.value = `Hello Sachidananda ji, we would like to request wholesale pricing and stockist supply details for ${prefilledBrand}.`;
    }
  }

  const statusBox = document.getElementById('formStatusBox');
  const statusSummary = document.getElementById('formStatusSummary');
  const mailtoBtn = document.getElementById('sendMailtoBtn');
  const copyBtn = document.getElementById('copyInquiryBtn');

  const validateField = (input) => {
    const group = input.closest('.form-group');
    if (!group) return true;

    const value = input.value.trim();
    let valid = true;

    if (input.hasAttribute('required') && !value) {
      valid = false;
    } else if (input.type === 'tel' && value) {
      const digits = value.replace(/\D/g, '');
      valid = digits.length >= 10 && digits.length <= 13;
    } else if (input.type === 'email' && value) {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    group.classList.toggle('invalid', !valid);
    return valid;
  };

  form.querySelectorAll('input, select, textarea').forEach((el) => {
    el.addEventListener('blur', () => validateField(el));
    el.addEventListener('input', () => {
      if (el.closest('.form-group')?.classList.contains('invalid')) {
        validateField(el);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const fields = Array.from(form.querySelectorAll('input, select, textarea'));
    const allValid = fields.every((field) => validateField(field));
    if (!allValid) {
      const firstInvalid = form.querySelector('.form-group.invalid input, .form-group.invalid select, .form-group.invalid textarea');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const businessName = document.getElementById('businessName').value.trim();
    const contactPerson = document.getElementById('contactPerson').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim() || 'Not provided';
    const city = document.getElementById('city').value.trim();
    const inquiryType = document.getElementById('inquiryType').value;
    const brandInterest = document.getElementById('brandInterest').value;
    const licenseNo = document.getElementById('licenseNo').value.trim() || 'Will share on call';
    const message = document.getElementById('inquiryMessage').value.trim();

    const refId = `JT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const plainSummary = [
      `Reference ID: ${refId}`,
      `Firm / Pharmacy Name: ${businessName}`,
      `Contact Person: ${contactPerson}`,
      `Phone / WhatsApp: ${phone}`,
      `Email: ${email}`,
      `District / City: ${city}`,
      `Inquiry Type: ${inquiryType}`,
      `Primary Brand Line: ${brandInterest}`,
      `Drug License / GSTIN: ${licenseNo}`,
      `Details: ${message}`
    ].join('\n');

    if (statusSummary) {
      statusSummary.textContent = `Thank you, ${contactPerson}. Inquiry ${refId} for ${businessName} (${city}) is ready for our Cuttack dispatch desk.`;
    }

    if (mailtoBtn) {
      const subject = encodeURIComponent(`[${refId}] B2B ${inquiryType} - ${businessName} (${city})`);
      const body = encodeURIComponent(plainSummary);
      mailtoBtn.href = `mailto:jyotitraders.odisha@gmail.com?subject=${subject}&body=${body}`;
    }

    if (copyBtn) {
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(plainSummary);
          copyBtn.textContent = 'Copied to Clipboard';
          setTimeout(() => {
            copyBtn.textContent = 'Copy Inquiry Details';
          }, 2200);
        } catch {
          copyBtn.textContent = 'Copy Failed — Use Email Button';
        }
      };
    }

    if (statusBox) {
      statusBox.classList.add('visible');
      statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
}
