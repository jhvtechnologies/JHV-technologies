/* 24/7 website chatbot for JHV Technologies.
   Works with no server (answers from the site's own content).
   For true AI answers, set AI_ENDPOINT to your own proxy (see notes). Never put an API key in this file. */
(() => {
  const AI_ENDPOINT = ''; // e.g. 'https://your-worker.workers.dev/chat'. Expects POST {messages:[{role,content}]} -> {reply:'...'}
  const PHONE = '+91 9580855012', EMAIL = 'info@jhvtechnologies.com', WA = 'https://wa.me/919580855012';
  const contact = [['Request a quote', 'contact.html'], ['WhatsApp', WA], ['Email us', 'mailto:' + EMAIL]];

  const kb = [
    { k: ['hi', 'hello', 'hey', 'namaste'], a: 'Hello! I\'m the JHV Technologies assistant, available 24/7. Ask me about annotation, web/app development, SEO, our process or how to get a quote.' },
    { k: ['annotat', 'label', 'lidar', '3d', 'image', 'video', 'audio', 'text', 'bounding', 'segmentation', 'training data'],
      a: 'We provide AI data annotation for image, video, LiDAR/3D, audio and text data, delivered as structured datasets for your pipeline.', l: [['See services', 'services.html'], ['Discuss a pilot', 'contact.html#pilot']] },
    { k: ['website', 'web develop', 'web design', 'app', 'mobile', 'ui', 'ux', 'design'],
      a: 'Besides annotation, we build websites and apps and handle UI/UX design.', l: [['Web & app services', 'services.html#web']] },
    { k: ['seo', 'search engine', 'ranking', 'google rank'], a: 'We offer SEO optimization to help your site get found and grow.', l: [['SEO services', 'services.html#seo']] },
    { k: ['automation', 'automate', 'ai agent', 'workflow'], a: 'We also build AI automation to cut repetitive work. Tell us your use case and we\'ll advise.', l: contact.slice(0, 1) },
    { k: ['process', 'how do you work', 'workflow', 'steps', 'guideline', 'start'],
      a: 'Our process: 1) scope the project, 2) define guidelines, 3) run a pilot, 4) scale and deliver with review checkpoints. To start, share a sample of your data, your label requirements and delivery expectations.', l: [['Our process', 'process.html']] },
    { k: ['pilot', 'sample', 'trial', 'test'], a: 'A pilot annotates a representative sample so we can review results together and refine the instructions before scaling.', l: [['Discuss a pilot', 'contact.html#pilot']] },
    { k: ['quality', 'accuracy', 'review', 'qa', 'check'], a: 'Quality is built in: guideline calibration, peer or specialist review, sampling against agreed criteria, issue tracking and a structured handover. We agree the quality bar before production.', l: [['Quality assurance', 'quality.html']] },
    { k: ['price', 'cost', 'quote', 'rate', 'charge', 'budget', 'how much'], a: 'Pricing depends on data type, volume, complexity and timeline, so we quote per project. Send us the details for a quote.', l: contact },
    { k: ['contact', 'phone', 'call', 'email', 'whatsapp', 'reach', 'talk', 'human', 'person'], a: `You can reach the team at ${PHONE} or ${EMAIL}. I'm here round the clock, and a team member will follow up on your enquiry.`, l: contact },
    { k: ['privacy', 'data safe', 'confidential', 'security', 'nda'], a: 'We only use details you send to reply to your enquiry. For confidentiality or NDA needs, please raise them when you contact us.', l: [['Privacy policy', 'privacy.html']] },
    { k: ['about', 'who are you', 'company', 'team'], a: 'JHV Technologies provides AI data annotation, web and app development, SEO and automation to help teams build, launch and grow.', l: [['About JHV', 'about.html']] },
    { k: ['location', 'address', 'where', 'review'], a: 'Find us and read reviews on Google.', l: [['Google location', 'https://share.google/llCIulHBxOeP2yr7k']] },
    { k: ['thank', 'thanks', 'bye'], a: 'You\'re welcome! Reach out any time.' }
  ];
  const chips = ['Annotation services', 'How does it work?', 'Get a quote', 'Contact'];

  const css = `
  .jc{position:fixed;left:16px;bottom:16px;z-index:9998;font:14px/1.45 'Instrument Sans',system-ui,sans-serif;--bg:#fff;--fg:#1b1d2e;--mu:#eef0f8;--ac:#6048e8;--bd:#d9dcee}
  [data-theme=dark] .jc{--bg:#171a33;--fg:#eceefa;--mu:#232748;--bd:#33385e}
  .jc-btn{width:56px;height:56px;border:0;border-radius:50%;background:var(--ac);color:#fff;font-size:24px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25)}
  .jc-win{display:none;position:absolute;left:0;bottom:70px;width:min(360px,calc(100vw - 32px));height:min(520px,70vh);background:var(--bg);color:var(--fg);border:1px solid var(--bd);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.3);flex-direction:column;overflow:hidden}
  .jc.open .jc-win{display:flex}
  .jc-head{background:var(--ac);color:#fff;padding:12px 14px;display:flex;justify-content:space-between;align-items:center}
  .jc-head small{display:block;opacity:.85;font-size:12px}
  .jc-x{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}
  .jc-log{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
  .jc-m{max-width:85%;padding:8px 12px;border-radius:14px;background:var(--mu);white-space:pre-wrap}
  .jc-m.me{align-self:flex-end;background:var(--ac);color:#fff}
  .jc-l{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .jc-l a,.jc-chip{border:1px solid var(--ac);color:var(--ac);background:transparent;border-radius:999px;padding:4px 10px;font-size:13px;text-decoration:none;cursor:pointer}
  .jc-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}
  .jc-form{display:flex;gap:6px;padding:10px;border-top:1px solid var(--bd)}
  .jc-form input{flex:1;min-width:0;padding:9px 12px;border:1px solid var(--bd);border-radius:999px;background:var(--bg);color:var(--fg);font:inherit}
  .jc-form button{border:0;border-radius:999px;background:var(--ac);color:#fff;padding:0 16px;cursor:pointer;font:inherit}
  body.form-active .jc{display:none}
  @media(prefers-reduced-motion:no-preference){.jc-win{animation:jcin .18s ease-out}@keyframes jcin{from{opacity:0;transform:translateY(8px)}}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const root = document.createElement('div');
  root.className = 'jc';
  root.innerHTML = `<div class="jc-win" role="dialog" aria-label="Chat with JHV Technologies">
    <div class="jc-head"><div><b>JHV Assistant</b><small>Online 24/7</small></div><button class="jc-x" type="button" aria-label="Close chat">×</button></div>
    <div class="jc-log" aria-live="polite"></div><div class="jc-chips"></div>
    <form class="jc-form"><input type="text" placeholder="Type your question…" aria-label="Your message" maxlength="500" autocomplete="off"><button>Send</button></form></div>
    <button class="jc-btn" type="button" aria-label="Open chat" aria-expanded="false"><i class="fa-solid fa-robot" aria-hidden="true"></i></button>`;
  document.body.append(root);
  const $ = s => root.querySelector(s), log = $('.jc-log'), input = $('input'), btn = $('.jc-btn');
  const history = [];

  function add(text, me, links) {
    const m = document.createElement('div');
    m.className = 'jc-m' + (me ? ' me' : '');
    text.split('info@jhvtechnologies.com').forEach((part, i) => {
      if (i) {
        const a = document.createElement('a'); a.href = 'mailto:info@jhvtechnologies.com'; a.textContent = 'info@jhvtechnologies.com';
        a.style.cssText = 'color:inherit;text-decoration:underline';
        m.append(a);
      }
      m.append(part);
    });
    if (links && links.length) {
      const box = document.createElement('div'); box.className = 'jc-l';
      links.forEach(([label, url]) => {
        const a = document.createElement('a'); a.href = url; a.textContent = label;
        if (url.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
        box.append(a);
      });
      m.append(box);
    }
    log.append(m); log.scrollTop = log.scrollHeight;
  }
  const local = q => {
    q = q.toLowerCase();
    let best = null, score = 0;
    for (const e of kb) {
      const s = e.k.filter(w => q.includes(w)).length;
      if (s > score) { score = s; best = e; }
    }
    return best || { a: `I'm not sure about that one. The team can answer it directly. Call ${PHONE} or send us a message.`, l: contact };
  };
  async function reply(q) {
    history.push({ role: 'user', content: q });
    if (AI_ENDPOINT) {
      try {
        const r = await fetch(AI_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }) });
        const { reply: text } = await r.json();
        if (text) { history.push({ role: 'assistant', content: text }); add(text, false, contact.slice(0, 1)); return; }
      } catch { /* fall back to built-in answers */ }
    }
    const e = local(q);
    history.push({ role: 'assistant', content: e.a });
    add(e.a, false, e.l);
  }
  function send(text) {
    text = text.trim(); if (!text) return;
    add(text, true); input.value = '';
    setTimeout(() => reply(text), 350);
  }
  chips.forEach(c => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'jc-chip'; b.textContent = c;
    b.onclick = () => send(c); $('.jc-chips').append(b);
  });
  const setOpen = o => {
    root.classList.toggle('open', o); btn.setAttribute('aria-expanded', o);
    if (o) { if (!log.children.length) add('Hi! I\'m the JHV assistant, here 24/7. How can I help?'); input.focus(); }
  };
  btn.onclick = () => setOpen(!root.classList.contains('open'));
  $('.jc-x').onclick = () => { setOpen(false); btn.focus(); };
  $('.jc-form').onsubmit = e => { e.preventDefault(); send(input.value); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) setOpen(false); });
})();