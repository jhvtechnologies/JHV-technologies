/* Floating contact menu, back-to-top button and enquiry form. */
(() => {
  const LINKEDIN = 'https://www.linkedin.com/company/jhv-technologies-llp/posts/'; // your LinkedIn profile
  const EMAIL = 'mailto:info@jhvtechnologies.com?subject=Project%20Inquiry&body=Hello%20JHV%20Team%2C';
  const links = [
    ['fa-brands fa-whatsapp', 'WhatsApp', 'https://wa.me/919580855012'],
    ['fa-solid fa-phone', 'Call', 'tel:+919580855012'],
    ['fa-solid fa-envelope', 'Email', EMAIL],
    ['fa-brands fa-instagram', 'Instagram', 'https://www.instagram.com/jhvtechnologies?avpt=MXd1YXU5NG45N2d4Mg=='],
    ['fa-brands fa-linkedin-in', 'LinkedIn', LINKEDIN],
    ['fa-solid fa-location-dot', 'Google Reviews & Location', 'https://share.google/llCIulHBxOeP2yr7k']
  ].filter(link => link[2]);
  const attrs = url => url.startsWith('http') ? 'target="_blank" rel="noopener"' : '';

  document.body.insertAdjacentHTML('beforeend', `
    <div class="fab">
      <button type="button" class="fab-main" aria-expanded="false" aria-controls="fab-menu" aria-label="Contact us">💬</button>
      <ul id="fab-menu">${links.map(([icon, name, url], i) =>
        `<li style="--i:${i}"><a href="${url}" ${attrs(url)}><i class="${icon}" aria-hidden="true"></i>${name}</a></li>`).join('')}</ul>
    </div>
    <button type="button" class="to-top" aria-label="Back to top">↑</button>`);
  // "Connect with us" cards above the footer. LinkedIn appears once its link is set.
  const find = name => links.find(link => link[1] === name);
  const cards = [
    ['instagram', find('Instagram'), 'Follow us on Instagram'],
    ['linkedin', find('LinkedIn'), 'Connect on LinkedIn'],
    ['google', find('Google Reviews & Location'), 'Find us and read reviews on Google']
  ].filter(card => card[1]);
  document.querySelector('[data-contact-form]')?.closest('main').insertAdjacentHTML('beforeend', `
    <section class="connect" aria-labelledby="connect-title"><div class="wrap">
      <h2 id="connect-title">Connect with us</h2>
      <div class="connect-grid">${cards.map(([type, [icon, name, url], text]) =>
        `<a class="connect-card ${type}" href="${url}" ${attrs(url)}>
          <i class="${icon}" aria-hidden="true"></i><span><b>${name === 'Google Reviews & Location' ? 'Google' : name}</b>${text}</span></a>`).join('')}
      </div></div></section>`);
  if (LINKEDIN) document.querySelectorAll('.social').forEach(el =>
    el.querySelector('.s-google').insertAdjacentHTML('beforebegin',
      `<a class="s-linkedin" href="${LINKEDIN}" ${attrs(LINKEDIN)} aria-label="LinkedIn" title="LinkedIn"><i class="fa-brands fa-linkedin-in" aria-hidden="true"></i></a>`));

  const fab = document.querySelector('.fab'), main = fab.querySelector('.fab-main');
  const setOpen = open => { fab.classList.toggle('open', open); main.setAttribute('aria-expanded', open); };
  main.addEventListener('click', () => setOpen(!fab.classList.contains('open')));
  document.addEventListener('click', e => { if (!fab.contains(e.target)) setOpen(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && fab.classList.contains('open')) { setOpen(false); main.focus(); }
  });

  const top = document.querySelector('.to-top');
  addEventListener('scroll', () => top.classList.toggle('show', scrollY > 600), { passive: true });
  top.addEventListener('click', () => scrollTo({ top: 0 })); // CSS controls smooth scrolling

  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  // On phones, hide the floating buttons while the form's send button is on screen or a field has focus.
  const hide = state => document.body.classList.toggle('form-active', state);
  new IntersectionObserver(([entry]) => hide(entry.isIntersecting)).observe(form.querySelector('[type=submit]'));
  form.addEventListener('focusin', () => hide(true));

  // WhatsApp follow-up: builds a wa.me link with the enquiry already typed in.
  const WHATSAPP_NUMBER = '919580855012'; // country code + number, no + or spaces
  const whatsappLink = data => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(
    'Hello JHV Team,\nI just sent an enquiry from your website.\n\n' +
    `Name: ${data.get('name') || '-'}\n` +
    `Email: ${data.get('email') || '-'}\n` +
    `Phone: ${data.get('phone') || '-'}\n` +
    `Company: ${data.get('company') || '-'}\n` +
    `Service: ${data.get('type') || '-'}\n` +
    `Details: ${data.get('details') || '-'}`);

  // ===== EMAIL SETTINGS: fill these in. Anything left empty ('') is skipped. =====
  // 1) Formspree (main email to your Gmail): create a form at formspree.io, copy the ID from
  //    its URL https://formspree.io/f/XXXXXXXX  ->  put XXXXXXXX here.
  const FORMSPREE_ID = 'mzegjbyl';
  // 2) EmailJS (backup email + auto-reply to the customer): emailjs.com -> Account -> API keys.
  const EMAILJS = {
    publicKey: 'cARszC1pURM5g385X',          // Account > General > Public Key
    serviceId: 'service_36soi7s',          // Email Services > your Gmail service ID
    templateId: 'template_v99osi6',         // Template that notifies YOU (used if Formspree is empty or fails)
    autoReplyTemplateId: 'template_v99osi6' // Optional template that thanks the CUSTOMER
  };

  const sendFormspree = async data => {
    const body = new FormData();
    data.forEach((value, key) => { if (!['access_key', 'botcheck', 'subject'].includes(key)) body.append(key, value); });
    body.append('_subject', 'Website project inquiry');
    const res = await fetch('https://formspree.io/f/' + FORMSPREE_ID, { method: 'POST', headers: { Accept: 'application/json' }, body });
    if (!res.ok) throw new Error('Formspree failed');
  };

  const sendEmailJS = async (templateId, data) => {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS.serviceId,
        template_id: templateId,
        user_id: EMAILJS.publicKey,
        template_params: {
          from_name: data.get('name'),
          from_email: data.get('email'),
          reply_to: data.get('email'),
          phone: data.get('phone'),
          company: data.get('company') || '-',
          service: data.get('type'),
          message: data.get('details'),
          subject: 'Website project inquiry'
        }
      })
    });
    if (!res.ok) throw new Error('EmailJS failed');
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const note = form.querySelector('.notice'), button = form.querySelector('[type=submit]');
    const data = new FormData(form);
    const say = (text, failed) => { note.textContent = ''; text.split('info@jhvtechnologies.com').forEach((part, i) => {
        if (i) {
          const a = document.createElement('a'); a.href = 'mailto:info@jhvtechnologies.com'; a.textContent = 'info@jhvtechnologies.com';
          a.style.cssText = 'color:inherit;text-decoration:underline';
          note.append(a);
        }
        note.append(part);
      });
      note.classList.toggle('error', failed); note.style.display = 'block'; };
    if (data.get('botcheck')) return; // spam trap: hidden checkbox ticked by bots

    const emailJsReady = EMAILJS.publicKey && EMAILJS.serviceId;
    if (!FORMSPREE_ID && !(emailJsReady && EMAILJS.templateId)) {
      say('The online form is not available yet. Please email info@jhvtechnologies.com or call +91 9580855012.', true);
      return;
    }

    button.disabled = true;
    try {
      let sent = false;
      // Main route: Formspree
      if (FORMSPREE_ID) { try { await sendFormspree(data); sent = true; } catch {} }
      // Backup route: EmailJS (only if Formspree is not set or failed)
      if (!sent && emailJsReady && EMAILJS.templateId) { await sendEmailJS(EMAILJS.templateId, data); sent = true; }
      if (!sent) throw new Error();

      // Auto-reply to the customer through EmailJS (optional, never blocks success)
      if (emailJsReady && EMAILJS.autoReplyTemplateId) sendEmailJS(EMAILJS.autoReplyTemplateId, data).catch(() => {});

      form.reset();
      say('Thank you. Your enquiry has been sent.', false);
      note.insertAdjacentHTML('beforeend',
        `<br><a class="btn small" style="margin-top:10px;display:inline-block" href="${whatsappLink(data)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Also send on WhatsApp</a>`);
    } catch {
      say('Your enquiry was not sent. Please try again or email info@jhvtechnologies.com.', true);
    }
    button.disabled = false;
  });
})();