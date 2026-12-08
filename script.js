(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ----- À adapter si besoin ----- */
  const WHATSAPP = '2290191995991';
  const EMAIL = 'contact@2asidof.com';
  const FOUNDED = 2020;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Année du pied de page + années d'expérience */
  const now = new Date().getFullYear();
  $('#year').textContent = now;
  const years = $('#years');
  years.dataset.n = Math.max(1, now - FOUNDED);
  years.textContent = years.dataset.n + '+';

  /* Thème clair / sombre */
  const root = document.documentElement;
  $('#theme').addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
  });

  /* Menu mobile */
  const burger = $('#burger'), nav = $('#nav'), scrim = $('#scrim');
  const menu = open => {
    nav.classList.toggle('open', open);
    scrim.classList.toggle('show', open);
    document.body.classList.toggle('lock', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  scrim.addEventListener('click', () => menu(false));
  $$('a', nav).forEach(a => a.addEventListener('click', () => menu(false)));
  document.addEventListener('keydown', e => e.key === 'Escape' && menu(false));
  addEventListener('resize', () => innerWidth > 980 && menu(false));

  /* Scroll : header, barre de progression, retour en haut */
  const header = $('#header'), bar = $('#bar'), top = $('#top');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', y > 10);
    top.classList.toggle('show', y > 600);
    bar.style.width = (max > 0 ? y / max * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* Lien de menu actif */
  const links = $$('.nav a[href^="#"]:not(.btn)');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => { const s = $(l.hash); if (s) spy.observe(s); });

  /* Apparition au scroll */
  const rv = new IntersectionObserver((es, o) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; rv.observe(el); });

  /* Compteurs animés */
  const count = el => {
    const n = +el.dataset.n, s = el.dataset.s || '';
    if (reduce) return (el.textContent = n + s);
    const t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / 1500, 1);
      el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))) + s;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const co = new IntersectionObserver((es, o) => es.forEach(e => {
    if (e.isIntersecting) { count(e.target); o.unobserve(e.target); }
  }), { threshold: .6 });
  $$('.num').forEach(el => co.observe(el));

  /* Mot animé dans le titre */
  const word = $('#word');
  if (!reduce) {
    const words = ['simplifier', 'protéger', 'automatiser', 'grandir'];
    let i = 0;
    setInterval(() => {
      i = (i + 1) % words.length;
      word.style.animation = 'none';
      void word.offsetWidth;
      word.textContent = words[i];
      word.style.animation = '';
    }, 2600);
  }

  /* Bandeau défilant en boucle */
  const track = $('#track');
  track.innerHTML += track.innerHTML;

  /* « Parler de ce service » pré-sélectionne le service */
  const select = $('#service');
  $$('[data-service]').forEach(a => a.addEventListener('click', () => {
    const o = [...select.options].find(o => o.textContent.trim() === a.dataset.service);
    if (o) select.value = o.value;
  }));

  /* Formulaire : validation + envoi WhatsApp ou email */
  const form = $('#form'), status = $('#status'), toast = $('#toast');
  const rules = {
    name: v => v.trim().length < 2 ? 'Veuillez saisir votre nom complet.' : '',
    email: v => !v.trim() ? 'Veuillez saisir votre email.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'Adresse email invalide.' : '',
    message: v => v.trim().length < 10 ? 'Message trop court (10 caractères minimum).' : ''
  };
  const check = input => {
    const err = rules[input.name](input.value);
    input.closest('.field').classList.toggle('bad', !!err);
    $('#e-' + input.name).textContent = err;
    return !err;
  };
  const fields = ['name', 'email', 'message'].map(id => $('#' + id));
  fields.forEach(f => {
    f.addEventListener('blur', () => check(f));
    f.addEventListener('input', () => f.closest('.field').classList.contains('bad') && check(f));
  });

  const say = txt => {
    toast.textContent = txt;
    toast.classList.add('show');
    clearTimeout(say.t);
    say.t = setTimeout(() => toast.classList.remove('show'), 4000);
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = fields.map(check);
    status.textContent = '';
    if (ok.includes(false)) { fields[ok.indexOf(false)].focus(); return say('Veuillez corriger les champs signalés.'); }

    const d = Object.fromEntries(new FormData(form));
    const isEn = (localStorage.getItem('lang') || 'fr') === 'en';
    const text = isEn
      ? `Hello 2A SIDOF SERVICES,\n\nMy name is ${d.name.trim()} (${d.email.trim()}).\nService of interest: ${d.service}\n\n${d.message.trim()}`
      : `Bonjour 2A SIDOF SERVICES,\n\nJe suis ${d.name.trim()} (${d.email.trim()}).\nService concerné : ${d.service}\n\n${d.message.trim()}`;
    const subject = (isEn ? 'Contact request - ' : 'Demande de contact - ') + d.service;
    const mail = e.submitter && e.submitter.dataset.ch === 'mail';

    if (mail) location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    else open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

    status.textContent = `Merci ${d.name.trim().split(' ')[0]} ! Il ne reste qu'à envoyer le message dans l'application ouverte.`;
    say('Message préparé avec succès ✔');
    form.reset();
  });
})();
/* Slider des services (mobile) */
(() => {
  const grid = document.querySelector('.svc-grid');
  if (!grid) return;
  const cards = [...grid.children];
  const mq = matchMedia('(max-width: 640px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, timer, resumeTimer, ticking = false, paused = false, visible = false;

  const dots = document.createElement('div');
  dots.className = 'dots';
  cards.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Voir le service ' + (i + 1));
    b.addEventListener('click', () => { pause(); go(i); });
    dots.appendChild(b);
  });
  grid.after(dots);

  const mark = i => {
    cur = i;
    cards.forEach((c, k) => c.classList.toggle('active', k === i));
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
  };

  const go = i => {
    const c = cards[i];
    const left = grid.scrollLeft + c.getBoundingClientRect().left - grid.getBoundingClientRect().left - (grid.clientWidth - c.offsetWidth) / 2;
    grid.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  };

  const nearest = () => {
    const g = grid.getBoundingClientRect(), mid = g.left + g.width / 2;
    let best = 0, dist = Infinity;
    cards.forEach((c, k) => {
      const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid);
      if (d < dist) { dist = d; best = k; }
    });
    return best;
  };

  grid.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { mark(nearest()); ticking = false; });
  }, { passive: true });

  const stop = () => clearInterval(timer);
  const play = () => {
    stop();
    if (reduce || !mq.matches || paused || !visible) return;
    timer = setInterval(() => go((cur + 1) % cards.length), 4500);
  };
  const pause = () => { paused = true; stop(); clearTimeout(resumeTimer); };
  const resume = () => { clearTimeout(resumeTimer); resumeTimer = setTimeout(() => { paused = false; play(); }, 6000); };

  grid.addEventListener('touchstart', pause, { passive: true });
  grid.addEventListener('touchend', resume, { passive: true });
  grid.addEventListener('focusin', pause);
  grid.addEventListener('focusout', resume);

  new IntersectionObserver(es => { visible = es[0].isIntersecting; play(); }, { threshold: .4 }).observe(grid);
  mq.addEventListener('change', () => { if (!mq.matches) grid.scrollTo({ left: 0 }); play(); });

  mark(0);
})();

/* Cartes de services : sur mobile, un tap sur une carte non active la centre d'abord */
(() => {
  const grid = document.querySelector('.svc-grid');
  if (!grid) return;
  const mq = matchMedia('(max-width: 640px)');
  grid.addEventListener('click', e => {
    const card = e.target.closest('.svc');
    if (!card || !mq.matches || card.classList.contains('active')) return;
    e.preventDefault();
    e.stopPropagation();
    card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, true);
})();

/* Clic n'importe où sur une carte = clic sur « Parler de ce service » */
(() => {
  const grid = document.querySelector('.svc-grid');
  if (!grid) return;
  grid.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const card = e.target.closest('.svc');
    const link = card && card.querySelector('a[data-service]');
    if (link) link.click();
  });
})();

/* Sélecteur de langue FR / EN */
(() => {
  'use strict';
  const D = {
    /* Navigation & accueil */
    "Accueil":"Home","À propos":"About","Démarrer un projet":"Start a project","Nos services":"Our services",
    "Simplifiez · Protégez · Automatisez":"Simplify · Protect · Automate",
    "Le partenaire digital qui vous aide à":"The digital partner that helps you",
    "simplifier":"simplify","protéger":"protect","automatiser":"automate","grandir":"grow",
    "Fondée en 2020 avec une vision mondiale,":"Founded in 2020 with a global vision,",
    "accompagne particuliers, entrepreneurs et entreprises dans leur transformation digitale, au-delà des frontières.":"supports individuals, entrepreneurs and companies in their digital transformation, beyond borders.",
    "Cybersécurité":"Cybersecurity","Surveillance active":"Active monitoring",
    "Intelligence artificielle":"Artificial intelligence","Tâches automatisées":"Automated tasks",
    "Équipe 2A SIDOF SERVICES au travail":"2A SIDOF SERVICES team at work",
    "Équipe 2A SIDOF SERVICES":"2A SIDOF SERVICES team",
    /* Bandeau */
    "Sites web":"Websites","Applications mobiles":"Mobile apps","ERP · CRM · RH":"ERP · CRM · HR",
    "GED / OCR":"Document digitization (EDM / OCR)","Matériel informatique":"IT hardware",
    "Intermédiation commerciale":"Business brokerage",
    /* À propos */
    "Une agence née à Cotonou,":"An agency born in Cotonou,","pensée pour le monde":"built for the world",
    "est une agence de développement numérique et de services informatiques intégrés. Elle couvre":"is a digital development agency offering integrated IT services. It covers",
    "12 domaines d'expertise":"12 areas of expertise",
    ": sites web, applications mobiles, e-commerce, logiciels de gestion, intelligence artificielle, cybersécurité, branding, dématérialisation, matériel informatique et intermédiation commerciale.":": websites, mobile apps, e-commerce, management software, artificial intelligence, cybersecurity, branding, document digitization, IT hardware and business brokerage.",
    "Siège social à":"Head office in","Mènontin, Cotonou (Bénin)":"Mènontin, Cotonou (Benin)",
    ", avec des bureaux de représentation à":", with representative offices in","et":"and",
    "Simplifier":"Simplify","Protéger":"Protect","Automatiser":"Automate",
    "Des outils clairs et faciles à prendre en main.":"Clear, easy-to-use tools.",
    "Vos données et votre réputation en sécurité.":"Your data and reputation, kept safe.",
    "Moins de tâches répétitives, plus de résultats.":"Fewer repetitive tasks, better results.",
    "Siège · Mènontin, Cotonou":"Head office · Mènontin, Cotonou",
    "années d'expérience":"years of experience","domaines d'expertise":"areas of expertise",
    "bureaux dans le monde":"offices worldwide","délai de réponse":"response time",
    /* Services */
    "Cinq expertises clés pour":"Five key areas of expertise to","digitaliser votre activité":"digitalize your business",
    "De l'idée au produit final : des solutions sur mesure, conçues pour durer.":"From idea to final product: tailor-made solutions, built to last.",
    "Sites web & applications mobiles":"Websites & mobile apps",
    "Sites web et applications mobiles":"Websites and mobile apps",
    "Sites vitrines, plateformes sur mesure et applications Android/iOS rapides, élégantes et pensées pour convertir.":"Showcase sites, custom platforms and Android/iOS apps that are fast, elegant and built to convert.",
    "Boutiques en ligne complètes avec paiement sécurisé (Mobile Money, cartes) et suivi des commandes.":"Complete online stores with secure payment (Mobile Money, cards) and order tracking.",
    "Logiciels de gestion":"Management software",
    "ERP, CRM et solutions RH pour piloter ventes, stocks, clients et équipes depuis un seul tableau de bord.":"ERP, CRM and HR solutions to manage sales, inventory, customers and teams from a single dashboard.",
    "Assistants intelligents, chatbots et automatisation pour gagner du temps et mieux exploiter vos données.":"Smart assistants, chatbots and automation to save time and make better use of your data.",
    "Audit, sécurisation de vos plateformes et surveillance continue contre les cyberattaques et la fraude.":"Audits, platform hardening and continuous monitoring against cyberattacks and fraud.",
    "Démarrer ce projet":"Start this project",
    "Et aussi :":"Also:",
    "branding · dématérialisation (GED/OCR) · vente et maintenance de matériel informatique · intermédiation commerciale":"branding · document digitization (EDM/OCR) · IT hardware sales and maintenance · business brokerage",
    /* Contact */
    "Parlons de":"Let's talk about","votre projet":"your project",
    "Nous répondons sous 24 h ouvrées.":"We reply within 24 business hours.",
    "Téléphone / WhatsApp":"Phone / WhatsApp","Siège social":"Head office",
    "Bureaux de représentation":"Representative offices","Mènontin, Cotonou, Bénin":"Mènontin, Cotonou, Benin",
    "Envoyez-nous un message":"Send us a message","Nom complet *":"Full name *",
    "Service concerné":"Service of interest","Votre message *":"Your message *",
    "Ex. Awa Koffi":"e.g. Awa Koffi","vous@exemple.com":"you@example.com",
    "Parlez-nous de votre projet…":"Tell us about your project…",
    "Je ne sais pas encore":"I don't know yet",
    "Logiciels de gestion (ERP, CRM, RH)":"Management software (ERP, CRM, HR)",
    "Autre service":"Other service","Par email":"By email",
    "Veuillez saisir votre nom complet.":"Please enter your full name.",
    "Veuillez saisir votre email.":"Please enter your email.",
    "Adresse email invalide.":"Invalid email address.",
    "Message trop court (10 caractères minimum).":"Message too short (10 characters minimum).",
    "Veuillez corriger les champs signalés.":"Please correct the highlighted fields.",
    "Message préparé avec succès ✔":"Message prepared successfully ✔",
    /* Pied de page */
    "Agence de développement numérique.":"Digital development agency.",
    "Solutions digitales sans frontières.":"Digital solutions without borders.",
    "Nos engagements":"Our commitments",
    "Réponse sous 24 h":"Reply within 24 h","Devis gratuit":"Free quote",
    "Livraison dans les délais":"On-time delivery","Support après livraison":"After-sales support",
    "2A SIDOF SERVICES. Tous droits réservés.":"2A SIDOF SERVICES. All rights reserved.",
    /* Accessibilité */
    "Navigation principale":"Main navigation","Changer de thème":"Switch theme",
    "5 domaines d'expertise":"5 areas of expertise",
    ": sites web & applications mobiles, e-commerce, logiciels de gestion, intelligence artificielle et cybersécurité.":": websites & mobile apps, e-commerce, business software, artificial intelligence and cybersecurity.",
    "Simplifiez, protégez, automatisez.":"Simplify, protect, automate.",
    "Simplifiez, protégez, automatisez":"Simplify, protect, automate",
    "Simplifiez":"Simplify","Protégez":"Protect","Automatisez":"Automate",
    "Ouvrir le menu":"Open menu","Fermer le menu":"Close menu","Retour en haut":"Back to top"
  };
  const P = [
    [/^Merci (.+) ! Il ne reste qu'à envoyer le message dans l'application ouverte\.$/, m => `Thank you ${m[1]}! You just need to send the message in the app that opened.`],
    [/^Voir le service (\d+)$/, m => 'View service ' + m[1]]
  ];
  const REV = Object.fromEntries(Object.entries(D).map(([f, e]) => [e, f]));
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const tr = s => {
    if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
    for (const [re, fn] of P) { const m = s.match(re); if (m) return fn(m); }
    return null;
  };

  const meta = document.querySelector('meta[name="description"]');
  const FR_TITLE = document.title, FR_META = meta ? meta.content : '';
  const EN_TITLE = '2A SIDOF SERVICES | Simplify, protect, automate';
  const EN_META = 'Digital development agency and integrated IT services. Cotonou, Paris, Abidjan, Kinshasa. Digital solutions without borders.';

  /* Les options gardent leur valeur française (message WhatsApp / email) */
  document.querySelectorAll('#service option').forEach(o => { o.value = o.textContent.trim(); });
  const sel = document.querySelector('#service');
  document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', () => {
    if (sel && [...sel.options].some(o => o.value === a.dataset.service)) sel.value = a.dataset.service;
  }));

  /* Textes */
  const orig = new WeakMap();
  const nodesIn = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => !n.nodeValue.trim() || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.nodeName)
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const out = [];
    while (w.nextNode()) out.push(w.currentNode);
    return out;
  };
  const toEN = n => {
    const raw = n.nodeValue, en = tr(norm(raw));
    if (en == null) return;
    orig.set(n, raw);
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    n.nodeValue = (/^[,.:;!?]/.test(en) ? '' : lead) + en + trail;
  };
  const toFR = n => {
    if (orig.has(n)) { n.nodeValue = orig.get(n); orig.delete(n); return; }
    const fr = REV[norm(n.nodeValue)];
    if (fr) n.nodeValue = n.nodeValue.replace(norm(n.nodeValue), fr);
  };

  /* Attributs (alt, placeholder, aria-label) */
  const ATTRS = ['alt', 'placeholder', 'aria-label'];
  const aOrig = new Map();
  const attrEN = (el, a) => {
    const v = el.getAttribute(a);
    if (v == null) return;
    const en = tr(norm(v));
    if (en == null) return;
    aOrig.set(el, { ...(aOrig.get(el) || {}), [a]: v });
    el.setAttribute(a, en);
  };
  const attrFR = () => {
    aOrig.forEach((o, el) => Object.entries(o).forEach(([a, v]) => el.setAttribute(a, v)));
    aOrig.clear();
  };

  /* Application de la langue */
  const btns = [...document.querySelectorAll('[data-lang]')];
  let lang = 'fr';
  const apply = l => {
    lang = l;
    document.documentElement.lang = l;
    if (l === 'en') {
      nodesIn(document.body).forEach(toEN);
      document.querySelectorAll('[alt],[placeholder],[aria-label]').forEach(el => ATTRS.forEach(a => attrEN(el, a)));
    } else {
      nodesIn(document.body).forEach(toFR);
      attrFR();
    }
    document.title = l === 'en' ? EN_TITLE : FR_TITLE;
    if (meta) meta.content = l === 'en' ? EN_META : FR_META;
    btns.forEach(b => {
      const on = b.dataset.lang === l;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    try { localStorage.setItem('lang', l); } catch (e) {}
  };
  const swap = l => {
    if (l === lang) return;
    document.body.classList.add('lang-fade');
    setTimeout(() => { apply(l); document.body.classList.remove('lang-fade'); }, 180);
  };
  btns.forEach(b => b.addEventListener('click', () => swap(b.dataset.lang)));

  /* Textes et attributs créés plus tard par le script (mot animé, erreurs, notifications, burger) */
  new MutationObserver(ms => {
    if (lang !== 'en') return;
    ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType === 3) { if (n.nodeValue.trim() && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) toEN(n); }
      else if (n.nodeType === 1) nodesIn(n).forEach(toEN);
    }));
  }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(ms => {
    if (lang === 'en') ms.forEach(m => attrEN(m.target, m.attributeName));
  }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['aria-label'] });

  /* Langue mémorisée */
  let saved = 'fr';
  try { saved = localStorage.getItem('lang') || 'fr'; } catch (e) {}
  if (saved === 'en') apply('en');
})();

/* Hero : diaporama en fondu */
(() => {
  'use strict';
  const fig = document.querySelector('.hero-img');
  const box = document.getElementById('hdots');
  if (!fig || !box) return;
  const slides = [...fig.querySelectorAll('.slide')];
  if (slides.length < 2) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, timer = null, x0 = null;

  const alive = n => slides[n].isConnected;
  const next = (n, d = 1) => {
    let k = n;
    do { k = (k + d + slides.length) % slides.length; } while (!alive(k) && k !== n);
    return k;
  };
  const dots = slides.map((_, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Photo ' + (n + 1));
    b.addEventListener('click', () => { go(n); start(); });
    box.appendChild(b);
    return b;
  });
  function go(n) {
    slides.forEach((s, k) => s.classList.toggle('on', k === n));
    dots.forEach((d, k) => { d.classList.toggle('on', k === n); d.hidden = !alive(k); });
    cur = n;
  }
  function stop() { clearInterval(timer); timer = null; }
  function start() {
    stop();
    if (!reduce) timer = setInterval(() => go(next(cur)), 5000);
  }

  fig.addEventListener('mouseenter', stop);
  fig.addEventListener('mouseleave', start);
  fig.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  fig.addEventListener('touchend', e => {
    if (x0 !== null) {
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(next(cur, dx < 0 ? 1 : -1));
    }
    x0 = null; start();
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  addEventListener('load', () => slides.forEach(s => { s.loading = 'eager'; }));

  go(0);
  start();
})();

/* Démarrer un projet : ouvre WhatsApp */
(() => {
  'use strict';
  const NUM = '2290191995991';
  const re = /^(démarrer un projet|start a project)/i;
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || a.hasAttribute('data-service')) return;
    if (!re.test(a.textContent.trim())) return;
    e.preventDefault();
    let lang = 'fr';
    try { lang = localStorage.getItem('lang') || 'fr'; } catch (err) {}
    const msg = lang === 'en'
      ? 'Hello 2A SIDOF SERVICES, I would like to start a project.'
      : 'Bonjour 2A SIDOF SERVICES, je souhaite démarrer un projet.';
    window.open('https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }, true);
})();

/* Services : le bouton ouvre WhatsApp avec le service */
(() => {
  'use strict';
  const NUM = '2290191995991';
  const en = s => {
    const t = s.toLowerCase();
    if (t.includes('cyber')) return 'Cybersecurity';
    if (t.includes('intelligence')) return 'Artificial intelligence';
    if (t.includes('commerce')) return 'E-commerce';
    if (t.includes('gestion') || t.includes('erp')) return 'Business software (ERP, CRM, HR)';
    if (t.includes('site') || t.includes('mobile')) return 'Websites & mobile apps';
    return s;
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-service]');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    const svc = a.dataset.service || '';
    let lang = 'fr';
    try { lang = localStorage.getItem('lang') || 'fr'; } catch (err) {}
    const msg = lang === 'en'
      ? `Hello 2A SIDOF SERVICES, I would like to start a project: ${en(svc)}.`
      : `Bonjour 2A SIDOF SERVICES, je souhaite démarrer un projet : ${svc}.`;
    window.open('https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }, true);
})();
