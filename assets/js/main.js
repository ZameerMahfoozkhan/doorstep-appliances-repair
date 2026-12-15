/**
 * Doorstep Appliances Repair — Shared Site Scripts
 * Handles mobile menu drawer, FAQ accordions, pre-selected service links,
 * dynamic copyright year, and Formspree enquiry validation/submission
 * with redirect to thank-you.html and telephone fallback on failure.
 */
(function () {
  'use strict';

  var PHONE_DISPLAY = '+91 9580659559';
  var PHONE_HREF = 'tel:+919580659559';
  var WHATSAPP_BASE = 'https://wa.me/919580659559';
  var FORMSPREE_ENDPOINT = 'https://formspree.io/f/xeakknlp';
  var THANK_YOU_URL = 'thank-you.html';

  function isWhatsappEnabled() {
    return document.body && document.body.getAttribute('data-whatsapp-available') === 'true';
  }

  /* 1. Dynamic Copyright Year */
  function initCopyrightYear() {
    var year = String(new Date().getFullYear());
    var targets = document.querySelectorAll('[data-current-year]');
    for (var i = 0; i < targets.length; i++) {
      targets[i].textContent = year;
    }
  }

  /* 2. Accessible Mobile Navigation Drawer */
  function initMobileNav() {
    var toggle = document.getElementById('menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    function setDrawerOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      if (open) {
        drawer.classList.add('is-open');
        drawer.removeAttribute('hidden');
      } else {
        drawer.classList.remove('is-open');
        drawer.setAttribute('hidden', '');
      }
    }

    setDrawerOpen(false);

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });

    drawer.addEventListener('click', function (event) {
      if (event.target && event.target.tagName === 'A') {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        toggle.focus();
      }
    });
  }

  /* 3. Accessible FAQ Accordion */
  function initFaqAccordion() {
    var triggers = document.querySelectorAll('.faq-trigger');
    if (!triggers.length) return;

    for (var i = 0; i < triggers.length; i++) {
      triggers[i].addEventListener('click', function () {
        var btn = this;
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        var isExpanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
        if (isExpanded) {
          panel.setAttribute('hidden', '');
        } else {
          panel.removeAttribute('hidden');
        }
      });
    }
  }

  /* 4. Pre-select Appliance Category from Cards or Query String (?service=...) */
  function selectApplianceOption(selectEl, serviceName) {
    if (!selectEl || !serviceName) return;
    var target = serviceName.trim().toLowerCase();
    for (var i = 0; i < selectEl.options.length; i++) {
      if (selectEl.options[i].value.toLowerCase() === target ||
          selectEl.options[i].text.toLowerCase() === target) {
        selectEl.selectedIndex = i;
        return;
      }
    }
  }

  function initServicePreselection() {
    var selectEl = document.getElementById('enquiry-appliance');
    if (!selectEl) return;

    if (window.URLSearchParams) {
      var params = new URLSearchParams(window.location.search);
      var fromQuery = params.get('service');
      if (fromQuery) {
        selectApplianceOption(selectEl, fromQuery);
      }
    }

    var cardBookButtons = document.querySelectorAll('[data-book-service]');
    for (var i = 0; i < cardBookButtons.length; i++) {
      cardBookButtons[i].addEventListener('click', function () {
        var serviceName = this.getAttribute('data-book-service');
        selectApplianceOption(selectEl, serviceName);
        var nameInput = document.getElementById('enquiry-name');
        if (nameInput) {
          setTimeout(function () {
            nameInput.focus({ preventScroll: true });
          }, 250);
        }
      });
    }
  }

  /* 5. Normalize & Validate Indian Mobile Number */
  function normalizeIndianMobile(raw) {
    var digits = (raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.indexOf('91') === 0) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.indexOf('0') === 0) {
      digits = digits.slice(1);
    }
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
  }

  /* 6. Service Enquiry Form (Formspree Submission + Thank You Redirect + Fallback) */
  function initEnquiryForm() {
    var form = document.getElementById('service-enquiry-form');
    if (!form) return;

    var nameEl = document.getElementById('enquiry-name');
    var phoneEl = document.getElementById('enquiry-phone');
    var applianceEl = document.getElementById('enquiry-appliance');
    var localityEl = document.getElementById('enquiry-locality');
    var problemEl = document.getElementById('enquiry-problem');
    var dateEl = document.getElementById('enquiry-date');
    var consentEl = document.getElementById('enquiry-consent');
    var errorBox = document.getElementById('enquiry-error');
    var resultBox = document.getElementById('enquiry-result');
    var submitBtn = document.getElementById('enquiry-submit-btn');

    if (dateEl) {
      var now = new Date();
      var yyyy = now.getFullYear();
      var mm = String(now.getMonth() + 1).padStart(2, '0');
      var dd = String(now.getDate()).padStart(2, '0');
      dateEl.setAttribute('min', yyyy + '-' + mm + '-' + dd);
    }

    function showError(msg, focusEl) {
      if (errorBox) {
        errorBox.textContent = msg;
        errorBox.classList.add('is-visible');
      }
      if (resultBox) {
        resultBox.classList.remove('is-visible');
        resultBox.innerHTML = '';
      }
      if (focusEl && typeof focusEl.focus === 'function') {
        focusEl.focus();
      }
    }

    function clearError() {
      if (errorBox) {
        errorBox.textContent = '';
        errorBox.classList.remove('is-visible');
      }
    }

    function renderFallbackSummary(messageText) {
      if (!resultBox) return;
      resultBox.innerHTML = '';

      var heading = document.createElement('h3');
      heading.style.marginBottom = '6px';
      heading.textContent = 'Alternative Contact Summary';

      var intro = document.createElement('p');
      intro.style.marginBottom = '8px';
      intro.style.fontSize = '0.92rem';
      intro.textContent = 'You can also call ' + PHONE_DISPLAY + ' directly and share your request details below so we can check availability and applicable charges.';

      var pre = document.createElement('pre');
      pre.className = 'form-result__summary';
      pre.textContent = messageText;

      var actions = document.createElement('div');
      actions.className = 'form-result__actions';

      var callLink = document.createElement('a');
      callLink.className = 'btn btn--primary btn--sm';
      callLink.href = PHONE_HREF;
      callLink.textContent = 'Call ' + PHONE_DISPLAY;
      actions.appendChild(callLink);

      if (isWhatsappEnabled()) {
        var waLink = document.createElement('a');
        waLink.className = 'btn btn--teal btn--sm';
        waLink.href = WHATSAPP_BASE + '?text=' + encodeURIComponent(messageText);
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        waLink.textContent = 'Continue to WhatsApp';
        actions.appendChild(waLink);
      }

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn--secondary btn--sm';
      copyBtn.textContent = 'Copy Summary';
      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(messageText).then(function () {
            copyBtn.textContent = 'Copied';
            setTimeout(function () {
              copyBtn.textContent = 'Copy Summary';
            }, 2500);
          });
        }
      });
      actions.appendChild(copyBtn);

      resultBox.appendChild(heading);
      resultBox.appendChild(intro);
      resultBox.appendChild(pre);
      resultBox.appendChild(actions);
      resultBox.classList.add('is-visible');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearError();

      var name = (nameEl && nameEl.value || '').trim();
      var rawPhone = (phoneEl && phoneEl.value || '').trim();
      var appliance = (applianceEl && applianceEl.value || '').trim();
      var locality = (localityEl && localityEl.value || '').trim();
      var problem = (problemEl && problemEl.value || '').trim();
      var preferredDate = (dateEl && dateEl.value || '').trim();

      if (name.length < 2) {
        showError('Please enter your name (at least 2 characters).', nameEl);
        return;
      }

      var validMobile = normalizeIndianMobile(rawPhone);
      if (!validMobile) {
        showError('Please enter a valid 10-digit Indian mobile number.', phoneEl);
        return;
      }

      if (!appliance) {
        showError('Please select the appliance category.', applianceEl);
        return;
      }

      if (!locality || locality.length < 3) {
        showError('Please enter your locality or 6-digit PIN code.', localityEl);
        return;
      }

      if (!consentEl || !consentEl.checked) {
        showError('Please review and accept the Privacy Policy consent checkbox before submitting.', consentEl);
        return;
      }

      var formattedDate = preferredDate || 'Flexible / To be discussed';
      var formattedProblem = problem || 'Not specified';
      var messageText = [
        'Hello Doorstep Appliances Repair,',
        '',
        'I would like to request an appliance repair service.',
        '',
        'Name: ' + name,
        'Phone: +91 ' + validMobile,
        'Appliance: ' + appliance,
        'Locality: ' + locality,
        'Problem: ' + formattedProblem,
        'Preferred Date: ' + formattedDate,
        '',
        'Please confirm service availability and applicable charges.'
      ].join('\n');

      var endpoint = form.getAttribute('action') || FORMSPREE_ENDPOINT;
      var formData = new FormData(form);
      formData.set('customerName', name);
      formData.set('customerPhone', '+91 ' + validMobile);
      formData.set('problemDescription', formattedProblem);
      formData.set('preferredDate', formattedDate);
      formData.set('sourcePage', window.location.pathname || '/');

      var defaultBtnText = submitBtn ? submitBtn.textContent : 'Submit Service Request';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting Request...';
      }

      fetch(endpoint, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json'
        }
      })
        .then(function (response) {
          if (response.ok) {
            window.location.assign(THANK_YOU_URL);
            return null;
          }
          return response.json().catch(function () { return {}; }).then(function (data) {
            var serverMsg = (data && Array.isArray(data.errors) && data.errors.length)
              ? data.errors.map(function (e) { return e.message; }).join(' ')
              : 'We could not submit the online form right now. Please call ' + PHONE_DISPLAY + ' directly.';
            throw new Error(serverMsg);
          });
        })
        .catch(function (err) {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = defaultBtnText;
          }
          showError(err && err.message ? err.message : 'Unable to send your request online. Please call ' + PHONE_DISPLAY + ' directly.');
          renderFallbackSummary(messageText);
        });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCopyrightYear();
    initMobileNav();
    initFaqAccordion();
    initServicePreselection();
    initEnquiryForm();
  });
})();
