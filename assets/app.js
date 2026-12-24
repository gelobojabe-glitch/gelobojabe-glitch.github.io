"use strict";
{
  /* ---------- Data ---------- */
  const IMG = {
    yb2026:'assets/img/yb2026.jpg',
    yb2025:'assets/img/yb2025.jpg',
    banner:'assets/img/banner.jpg',
    bib:'assets/img/bib.jpg',
  };
  const designs = [
    ['banner','Computer Systems Servicing banner','Outdoor banner · 96 × 36 in','md:col-span-2 lg:col-span-3'],
    ['yb2026','Yearbook 2026 cover','Dominican College of Sta. Rosa','' ],
    ['yb2025','Yearbook 2025 cover','Dominican College of Sta. Rosa','' ],
    ['bib','Running Fest race bibs','Event print · A4','md:col-span-2 lg:col-span-1']
  ];

  const skillsDev = [
    ['layers','Full-Stack Web Development','APIs, auth, dashboards, deployment'],
    ['database','Database Design & Management','Schemas, queries, reporting'],
    ['cpu','System Architecture & Hardware Integration','Kiosks, sensors, peripherals'],
  ];
  const skillsDesign = [
    ['layout-template','UI/UX & Graphic Design','Interfaces people enjoy using'],
    ['sparkles','Brand Identity & Visual Assets','Logos, social, print collateral'],
    ['component','Modern Frontend Frameworks','React, Tailwind, component systems'],
  ];
  const tools = ['HTML','CSS','JavaScript','Python','Photoshop','Canva'];

  const experience = [
    ['users','Founder & Developer','Independent dev team','2026 – Present','Started a small team that builds custom systems: POS & inventory, a printing kiosk, an accreditation database, and now an LMS.'],
    ['monitor','IT / ICT Teacher','Dominican College of Sta. Rosa, Laguna, Inc.','Aug 2022 – Present','Teaching computer programming and ICT to students.'],
    ['book-image','Yearbook Graphic Designer','Dominican College of Sta. Rosa, Laguna, Inc.','2023 – Present','Designing and laying out the school yearbook, from cover to final pages.'],
  ];

  const projects = [
    {
      title:'POS & Inventory System',
      icon:'shopping-cart',
      desc:'An end-to-end point-of-sale and inventory tracking solution designed to streamline transactions, monitor stock levels in real time, and generate clear operational reports.',
      tags:['Full-Stack','Database','Reporting','UI Design'],
      meta:'Founder & Developer · 2026',
      mock:'posWide',
      wide:true
    },
    {
      title:'EskwelaDocs',
      icon:'file-check-2',
      desc:'A school document system for Philippine schools. Students and alumni request documents online, pay by e-wallet or bank, and track their status. Registrars verify payments, accept walk-ins, keep student records and grades, and generate certificates and transcripts ready to print and sign. Installs like an app, with two-step or fingerprint sign-in.',
      tags:['Tailwind CSS','JavaScript','Supabase','PWA','Document Generation'],
      meta:'Developer · 2026',
      mock:'eskweladocs',
      live:'eskweladocs-demo/',
      liveLabel:'Open the demo'
    },
    {
      title:'Vendo Printing Machine',
      icon:'printer',
      desc:'An automated self-service printing kiosk combining custom software control with hardware integration for convenient, coin/digital-ready document printing.',
      tags:['Hardware','Embedded','Kiosk UI','Payments'],
      meta:'Founder & Developer · 2026',
      mock:'vendo'
    },
    {
      title:'Asian Dances Interactive Module',
      icon:'book-open',
      desc:'A 24-page interactive flipbook that teaches six dances from the Philippines and Thailand, made for a teacher client. Students turn the pages, watch the videos, write their answers and take a 20-item post-test with automatic scoring. An offline version covers the lessons and quiz without internet.',
      tags:['Instructional Design','Canva','HTML','JavaScript','Offline-Ready'],
      meta:'Designer & Developer · 2026',
      mock:'dances',
      wide:true,
      live:'https://asian-dances-module.netlify.app'
    },
    {
      title:'Master Database for School Accreditation',
      icon:'folder-search',
      desc:'A centralized, structured database platform built to organize, track, and retrieve institutional documents and compliance records efficiently during accreditation.',
      tags:['Database','Search','Records','Web App'],
      meta:'Founder & Developer · 2026',
      mock:'db'
    },
    {
      title:'Dominican College Yearbook',
      icon:'book-image',
      desc:'Full yearbook design for Dominican College of Sta. Rosa, Laguna — cover art, page layouts, photo editing and typography that capture each school year.',
      tags:['Graphic Design','Layout','Photo Editing','Print'],
      meta:'Graphic Designer · 2023 – Present',
      mock:'book',
      design:true
    }
  ];

  /* ---------- Mockups (pure HTML/CSS placeholders) ---------- */
  const mocks = {
    pos:`
      <div class="flex h-full gap-3 p-4">
        <div class="flex flex-1 flex-col gap-2">
          <div class="flex items-center justify-between"><span class="font-mono text-[10px] text-mute">STOCK LEVELS</span><span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span></div>
          ${[[82,'#38BDF8'],[56,'#6366F1'],[24,'#F87171'],[68,'#38BDF8']].map(([w,c],i)=>`
            <div class="flex items-center gap-2"><span class="w-8 font-mono text-[9px] text-mute">SKU${i+1}</span><div class="h-2 flex-1 rounded-full bg-line"><div class="h-2 rounded-full" style="width:${w}%;background:${c}"></div></div></div>`).join('')}
          <div class="mt-auto flex items-end gap-1">${[40,65,50,80,58,92,74].map(h=>`<div class="flex-1 rounded-t bg-gradient-to-t from-indigo/40 to-cyan/80" style="height:${h*0.42}px"></div>`).join('')}</div>
        </div>
        <div class="w-[38%] rounded-lg border border-line bg-bg/80 p-2.5 font-mono text-[9px] leading-4 text-mute">
          <div class="mb-1.5 text-center text-ink">RECEIPT</div>
          <div class="flex justify-between"><span>Item A</span><span>120</span></div>
          <div class="flex justify-between"><span>Item B</span><span>85</span></div>
          <div class="flex justify-between"><span>Item C</span><span>40</span></div>
          <div class="my-1.5 border-t border-dashed border-line"></div>
          <div class="flex justify-between text-cyan"><span>TOTAL</span><span>245</span></div>
          <div class="mt-2 h-4 rounded bg-cyan/90"></div>
        </div>
      </div>`,
    vendo:`
      <div class="flex h-full items-center justify-center gap-5 p-4">
        <div class="relative h-[150px] w-[100px] rounded-xl border border-line bg-gradient-to-b from-[#1E293B] to-bg p-2 shadow-lg">
          <div class="h-[52px] rounded-md border border-cyan/40 bg-cyan/10 p-1.5">
            <div class="h-1.5 w-10 rounded bg-cyan/70"></div>
            <div class="mt-1 h-1 w-14 rounded bg-mute/40"></div>
            <div class="mt-1 h-1 w-8 rounded bg-mute/40"></div>
            <div class="mt-1.5 ml-auto h-3 w-8 rounded bg-indigo"></div>
          </div>
          <div class="mt-2 flex gap-1.5"><span class="h-5 w-5 rounded-full border border-line bg-bg"></span><span class="h-5 flex-1 rounded border border-line bg-bg"></span></div>
          <div class="absolute inset-x-3 bottom-3 h-2 rounded-sm bg-bg ring-1 ring-line"></div>
          <div class="absolute bottom-[-14px] left-1/2 h-6 w-12 -translate-x-1/2 rounded-sm bg-ink/90 shadow"></div>
        </div>
        <div class="space-y-2 font-mono text-[10px]">
          <div class="flex items-center gap-2 text-mute"><span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>coin_acceptor</div>
          <div class="flex items-center gap-2 text-mute"><span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>printer_ready</div>
          <div class="flex items-center gap-2 text-mute"><span class="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan"></span>job #0427</div>
          <div class="mt-2 h-1.5 w-24 rounded-full bg-line"><div class="h-1.5 w-2/3 rounded-full bg-cyan"></div></div>
        </div>
      </div>`,
    db:`
      <div class="flex h-full flex-col gap-2 p-4">
        <div class="flex items-center gap-2 rounded-md border border-line bg-bg/70 px-2.5 py-1.5">
          <svg class="h-3 w-3 text-mute" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <span class="font-mono text-[10px] text-mute">area:"Instruction" status:complete</span>
        </div>
        <div class="flex-1 overflow-hidden rounded-md border border-line">
          <div class="grid grid-cols-[1.4fr_1fr_.8fr] bg-line/50 px-2.5 py-1.5 font-mono text-[9px] text-mute"><span>DOCUMENT</span><span>AREA</span><span>STATUS</span></div>
          ${[['Faculty Profile','Area I','ok'],['Syllabi 2025','Area II','ok'],['Research Log','Area III','wip'],['Lab Inventory','Area IV','ok']].map(([d,a,s])=>`
            <div class="grid grid-cols-[1.4fr_1fr_.8fr] items-center border-t border-line px-2.5 py-1.5 text-[10px]">
              <span class="truncate text-ink">${d}</span><span class="text-mute">${a}</span>
              <span class="w-fit rounded px-1.5 py-0.5 font-mono text-[8px] ${s==='ok'?'bg-emerald-400/15 text-emerald-300':'bg-amber-400/15 text-amber-300'}">${s==='ok'?'DONE':'IN PROG'}</span>
            </div>`).join('')}
        </div>
      </div>`
  };

  mocks.posWide = `
    <div class="flex h-full flex-col p-4 sm:p-5 text-[11px]">
      <div class="mb-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2"><span class="grid h-6 w-6 place-items-center rounded-md bg-cyan font-mono text-[10px] font-medium text-bg">P</span><span class="font-display text-sm font-semibold text-ink">Point of Sale</span><span class="hidden rounded bg-line px-1.5 py-0.5 font-mono text-[9px] text-mute sm:inline">Counter 1</span></div>
        <div class="flex items-center gap-1.5">
          <span class="rounded-md border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 font-mono text-[9px] text-amber-300">2 low stock</span>
          <span class="flex items-center gap-1 rounded-md border border-line px-2 py-0.5 font-mono text-[9px] text-mute"><span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>synced</span>
        </div>
      </div>
      <div class="grid min-h-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div class="flex min-h-0 flex-col gap-2">
          <div class="flex items-center gap-2 rounded-md border border-line bg-bg/70 px-2.5 py-1.5"><svg class="h-3 w-3 text-mute" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span class="font-mono text-[10px] text-mute">Scan barcode or search item…</span></div>
          <div class="grid flex-1 grid-cols-3 gap-2">
            ${[['Coffee 3-in-1','12.00',48,'from-amber-500/40'],['Bottled water','20.00',96,'from-sky-400/40'],['Bread loaf','65.00',4,'from-orange-400/40'],['Instant noodles','16.00',120,'from-rose-400/40'],['Canned tuna','38.00',3,'from-teal-400/40'],['Rice 1 kg','58.00',35,'from-lime-400/30']].map(([n,p,q,g])=>`
              <div class="flex flex-col justify-between rounded-lg border border-line bg-gradient-to-br ${g} to-panel p-2">
                <span class="truncate leading-tight text-ink">${n}</span>
                <span class="mt-1 flex items-end justify-between"><span class="font-mono text-[10px] text-ink">₱${p}</span><span class="font-mono text-[9px] ${q<5?'text-amber-300':'text-mute'}">${q} left</span></span>
              </div>`).join('')}
          </div>
        </div>
        <div class="flex min-h-0 flex-col rounded-lg border border-line bg-bg/80 p-2.5">
          <div class="mb-1.5 flex justify-between font-mono text-[9px] text-mute"><span>CURRENT SALE</span><span>#0428</span></div>
          ${[['Coffee 3-in-1','×4','48.00'],['Bottled water','×2','40.00'],['Bread loaf','×1','65.00'],['Canned tuna','×2','76.00']].map(([n,q,t])=>`
            <div class="flex justify-between border-b border-line/70 py-1"><span class="text-ink">${n} <span class="text-mute">${q}</span></span><span class="font-mono text-ink">${t}</span></div>`).join('')}
          <div class="mt-auto space-y-0.5 pt-2 font-mono text-[10px]">
            <div class="flex justify-between text-mute"><span>Subtotal</span><span>229.00</span></div>
            <div class="flex justify-between text-sm font-medium text-cyan"><span>TOTAL</span><span>₱229.00</span></div>
          </div>
          <div class="mt-2 grid grid-cols-[1fr_auto] gap-1.5"><span class="rounded-md bg-cyan py-1.5 text-center font-medium text-bg">Charge ₱229.00</span><span class="rounded-md border border-line px-2 py-1.5 text-mute">Report</span></div>
        </div>
      </div>
      <span class="mt-2 font-mono text-[9px] text-mute/70">Interface preview · sample items</span>
    </div>`;

  mocks.eskweladocs = `
    <div class="relative h-full w-full overflow-hidden">
      <img src="assets/img/eskweladocs-admin.jpg" alt="EskwelaDocs registrar dashboard showing request totals and a table of document requests" class="absolute left-4 top-4 w-[86%] rounded-lg shadow-2xl shadow-black/60 ring-1 ring-line" loading="lazy">
      <img src="assets/img/eskweladocs-maker.jpg" alt="EskwelaDocs document maker showing a transcript of records" class="absolute bottom-[-30%] right-4 w-[52%] rounded-lg shadow-2xl shadow-black/70 ring-1 ring-line" loading="lazy">
      <span class="absolute bottom-2 left-4 rounded bg-bg/80 px-1.5 py-0.5 font-mono text-[10px] text-mute">Sample data shown</span>
    </div>`;

  mocks.book = `
    <div class="relative flex h-full items-center justify-center p-4">
      <img src="${IMG.yb2025}" alt="Yearbook 2025 cover" class="absolute left-[calc(50%-120px)] top-6 h-[150px] w-auto -rotate-6 rounded-sm shadow-2xl shadow-black/60 ring-1 ring-line" loading="lazy">
      <img src="${IMG.yb2026}" alt="Yearbook 2026 cover" class="relative left-6 h-[172px] w-auto rotate-3 rounded-sm shadow-2xl shadow-black/70 ring-1 ring-line" loading="lazy">
    </div>`;

  mocks.dances = `
    <div class="relative flex h-full items-center justify-center p-4">
      <div class="flex shadow-2xl shadow-black/60 dances-spread">
        <img src="assets/img/dances-p2.jpg" alt="" class="h-full w-auto" loading="lazy">
        <img src="assets/img/dances-p3.jpg" alt="" class="h-full w-auto" loading="lazy">
      </div>
      <img src="assets/img/dances-cover.jpg" alt="" class="absolute -rotate-6 rounded-sm shadow-2xl shadow-black/70 ring-1 ring-line dances-cover" loading="lazy">
    </div>`;

  /* ---------- Render ---------- */
  document.getElementById('expList').innerHTML = experience.map(([ic,role,org,date,desc])=>`
    <li class="relative pb-10 last:pb-0">
      <span class="absolute -left-[49px] top-0 grid h-9 w-9 place-items-center rounded-full border border-line bg-panel text-cyan"><i data-lucide="${ic}" class="h-4 w-4"></i></span>
      <p class="font-mono text-xs text-cyan">${date}</p>
      <h3 class="mt-1.5 font-display text-xl font-semibold">${role}</h3>
      <p class="text-sm text-ink/80">${org}</p>
      <p class="mt-2 max-w-lg text-sm leading-relaxed text-mute">${desc}</p>
    </li>`).join('');

  const skillItem = ([ic,t,s],accent) => `
    <li class="flex gap-3">
      <i data-lucide="${ic}" class="mt-0.5 h-4 w-4 flex-none ${accent}"></i>
      <div><p class="text-sm font-medium text-ink">${t}</p><p class="text-xs text-mute">${s}</p></div>
    </li>`;
  document.getElementById('skillsDev').innerHTML = skillsDev.map(s=>skillItem(s,'text-cyan')).join('');
  document.getElementById('skillsDesign').innerHTML = skillsDesign.map(s=>skillItem(s,'text-indigo')).join('');
  document.getElementById('toolTags').innerHTML = tools.map(t=>`<span class="rounded-md border border-line bg-bg/60 px-2.5 py-1 font-mono text-xs text-mute transition hover:border-cyan/50 hover:text-ink">${t}</span>`).join('');

  document.getElementById('projectGrid').innerHTML = projects.map((p,i)=>`
    <article class="reveal glass group flex ${p.wide?'flex-col md:col-span-2 lg:flex-row':'flex-col'} overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1.5 hover:border-cyan/40 hover:shadow-[0_20px_60px_-20px_rgba(56,189,248,.35)]" style="transition-delay:${i*60}ms">
      <div class="relative ${p.mock==='posWide'?'h-[500px] sm:h-[340px] lg:h-auto':p.wide?'h-[240px] sm:h-[320px] lg:h-auto lg:min-h-[360px] lg:w-[58%] lg:flex-none lg:border-b-0 lg:border-r':'h-[200px]'} overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_top,#1E293B_0%,#0B0F17_70%)]" aria-hidden="true">
        <div class="h-full transition duration-500 group-hover:scale-[1.03]">${mocks[p.mock]}</div>
        ${p.mock==='posWide'?'':'<span class="absolute right-3 top-3 font-mono text-[10px] text-mute/70">preview</span>'}
      </div>
      <div class="flex flex-1 flex-col p-6">
        <div class="mb-3 flex items-center gap-2.5">
          <i data-lucide="${p.icon}" class="h-4 w-4 text-cyan"></i>
          <h3 class="font-display text-xl font-semibold leading-snug">${p.title}</h3>
        </div>
        <p class="mb-3 font-mono text-xs text-mute/80">${p.meta}</p>
        <p class="text-sm leading-relaxed text-mute">${p.desc}</p>
        <ul class="mt-5 flex flex-wrap gap-1.5">${p.tags.map(t=>`<li class="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-mute">${t}</li>`).join('')}</ul>
        <div class="mt-auto flex gap-2 pt-6">
          ${p.code ? `<a href="${p.code}" target="_blank" rel="noopener noreferrer" class="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink/95 text-sm font-medium text-bg transition hover:bg-cyan" aria-label="View code for ${p.title} on GitHub">
            <i data-lucide="github" class="h-4 w-4"></i> View code
          </a>` : p.live ? `<a href="${p.live}" target="_blank" rel="noopener noreferrer" class="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink/95 text-sm font-medium text-bg transition hover:bg-cyan" aria-label="Open ${p.title} in a new tab">
            <i data-lucide="external-link" class="h-4 w-4"></i> ${p.liveLabel || 'Open the module'}
          </a>` : p.design ? `<a href="#design" class="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink/95 text-sm font-medium text-bg transition hover:bg-cyan">
            <i data-lucide="images" class="h-4 w-4"></i> See the designs
          </a>` : `<a href="#contact" class="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink/95 text-sm font-medium text-bg transition hover:bg-cyan" aria-label="Ask Mark about ${p.title}">
            <i data-lucide="message-square" class="h-4 w-4"></i> Ask for a demo
          </a>`}
        </div>
      </div>
    </article>`).join('');

  document.getElementById('designGrid').innerHTML = designs.map(([k,t,sub,span],i)=>`
    <figure class="reveal group ${span} flex flex-col overflow-hidden rounded-2xl border border-line bg-panel">
      <button type="button" data-k="${k}" data-t="${t}" class="flex w-full flex-1 items-center justify-center bg-[radial-gradient(ellipse_at_top,#1E293B_0%,#0B0F17_75%)] p-5 text-left" aria-label="Open larger view of ${t}">
        <img src="${IMG[k]}" alt="${t}" loading="lazy" class="mx-auto ${k==='banner'?'w-full':'h-[260px] w-auto sm:h-[300px]'} rounded-md shadow-xl shadow-black/50 transition duration-500 group-hover:scale-[1.02]">
      </button>
      <figcaption class="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
        <span><span class="block font-display font-semibold">${t}</span><span class="text-xs text-mute">${sub}</span></span>
        <i data-lucide="maximize-2" class="h-4 w-4 flex-none text-mute"></i>
      </figcaption>
    </figure>`).join('');
  const lb=document.getElementById('lb'), lbImg=document.getElementById('lbImg'), lbCap=document.getElementById('lbCap');
  document.getElementById('designGrid').addEventListener('click',e=>{
    const b=e.target.closest('button[data-k]'); if(!b) return;
    lbImg.src=IMG[b.dataset.k]; lbImg.alt=b.dataset.t; lbCap.textContent=b.dataset.t;
    if(lb.showModal) lb.showModal(); else lb.setAttribute('open','');
  });
  lb.addEventListener('click',e=>{ if(e.target===lb||e.target.closest('[data-close-lb]')) lb.close(); });

  if (window.lucide) lucide.createIcons();
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Placeholder case-study links ---------- */
  document.querySelectorAll('a[href="#"]').forEach(a=>a.addEventListener('click',e=>e.preventDefault()));

  /* ---------- Sticky nav background on scroll ---------- */
  const nav = document.querySelector('[data-nav]');
  const setNav = () => { const s = scrollY > 10; nav.classList.toggle('bg-bg/80', s); nav.classList.toggle('backdrop-blur-xl', s); nav.classList.toggle('border-b', s); nav.classList.toggle('border-line', s); };
  addEventListener('scroll', setNav, {passive:true}); setNav();

  /* ---------- Mobile menu ---------- */
  const btn = document.getElementById('menuBtn'), menu = document.getElementById('mobileMenu');
  const setMenu = open => {
    menu.classList.toggle('hidden', !open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    btn.querySelector('[data-open]')?.classList.toggle('hidden', open);
    btn.querySelector('[data-close]')?.classList.toggle('hidden', !open);
  };
  btn.addEventListener('click', () => setMenu(menu.classList.contains('hidden')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Contact details are assembled at runtime so simple scrapers can't harvest them */
  const dec = a => String.fromCharCode(...a);
  const EMAIL = dec([98,111,106,97,98,101,109,64,103,109,97,105,108,46,99,111,109]);
  const PHONE = dec([48,57,49,55,49,54,51,53,50,55,53]);
  const PHONE_TXT = dec([48,57,49,55,32,49,54,51,32,53,50,55,53]);
  document.querySelectorAll('[data-email]').forEach(e => e.textContent = EMAIL);
  document.querySelectorAll('[data-phone]').forEach(e => e.textContent = PHONE_TXT);
  const ml = document.getElementById('mailLink'); if (ml) ml.href = 'mailto:' + EMAIL;

  /* ---------- Copy email ---------- */
  const makeCopy = (id, value, label) => {
    const b = document.getElementById(id); let timer;
    const flash = (msg, ok) => {
      b.querySelector('[data-label]').textContent = msg;
      b.querySelector('[data-ico-copy]')?.classList.toggle('hidden', ok);
      b.querySelector('[data-ico-check]')?.classList.toggle('hidden', !ok);
      clearTimeout(timer);
      timer = setTimeout(() => {
        b.querySelector('[data-label]').textContent = label;
        b.querySelector('[data-ico-copy]')?.classList.remove('hidden');
        b.querySelector('[data-ico-check]')?.classList.add('hidden');
      }, 2000);
    };
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(value); flash('Copied!', true); }
      catch {
        try {
          const t = document.createElement('textarea'); t.value = value; t.style.position='fixed'; t.style.opacity='0';
          document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove();
          flash(ok ? 'Copied!' : 'Select & copy', ok);
        } catch { flash('Select & copy', false); }
      }
    });
  };
  makeCopy('copyBtn', EMAIL, 'Copy email');
  makeCopy('copyPhone', PHONE, 'Copy number');

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); }
  }), {threshold:.12, rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));
}
