'use strict';
(function(){
  const toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('.nav-links');
  if(toggle&&nav){const close=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')};toggle.addEventListener('click',()=>{const opened=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(opened))});nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus()}});document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))close()});window.matchMedia('(min-width: 961px)').addEventListener('change',e=>{if(e.matches)close()});}
  for(const wrapper of document.querySelectorAll('[data-filter-group]')){
    const query=wrapper.querySelector('[data-search]'), category=wrapper.querySelector('[data-category]'), items=[...wrapper.querySelectorAll('[data-filter-item]')], count=wrapper.querySelector('[data-filter-count]'), empty=wrapper.querySelector('[data-filter-empty]');
    function apply(){let n=0;const words=(query?.value||'').toLowerCase().trim().split(/\s+/).filter(Boolean),cat=category?.value||'';for(const item of items){const text=(item.textContent+' '+(item.dataset.keywords||'')).toLowerCase();const match=(!cat||item.dataset.category===cat)&&words.every(word=>text.includes(word));item.hidden=!match;if(match)n++}if(count)count.textContent=`${n} of ${items.length} results`;if(empty)empty.hidden=n!==0}
    query?.addEventListener('input',apply);category?.addEventListener('change',apply);apply();
  }
  const service=document.querySelector('#service');if(service){const selected=new URLSearchParams(location.search).get('service');if(selected&&[...service.options].some(o=>o.value===selected))service.value=selected;}
  const form=document.querySelector('#enquiry-form');if(form)form.addEventListener('submit',e=>{if(!form.checkValidity()){e.preventDefault();form.reportValidity()}});
})();


// Phase 1: every English page can reach the Arabic site. Exact counterparts use static links.
(function languageNavigation(){
  if(document.documentElement.lang!=='en'||document.querySelector('.language-switch'))return;
  const shell=document.querySelector('.site-header .nav-shell');
  if(!shell)return;
  const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/css/bilingual.css?v=1';document.head.appendChild(css);
  shell.classList.add('bilingual-nav');
  const link=document.createElement('a');link.className='language-switch';link.href='/ar/';link.hreflang='ar';link.lang='ar';link.dir='rtl';link.textContent='العربية';link.title='Arabic homepage – this page is currently available in English';link.setAttribute('aria-label','Visit the Arabic homepage');shell.appendChild(link);
})();

// Optional Google Analytics 4 (basic opt-in consent).
(function () {
  const id = 'G-L79T1HP0KV';
  const key = 'atlt_analytics_choice_v1';
  if (!['anwartihama.com', 'www.anwartihama.com'].includes(location.hostname)) return;
  if (document.getElementById('atlt-analytics-settings')) return;

  let choice = null;
  try {
    const stored = JSON.parse(localStorage.getItem(key) || 'null');
    if (stored && ['allow', 'deny'].includes(stored.value) && Date.now() < stored.until) choice = stored.value;
  } catch (_) { /* Storage can be disabled. Ask again on the next page. */ }
  let started = false;
  const disableKey = 'ga-disable-' + id;
  window[disableKey] = true;

  function startAnalytics() {
    if (started) return;
    started = true;
    window[disableKey] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer.split(/[?#]/)[0]
    });
    const script = document.createElement('script');
    script.async = true;
    script.id = 'atlt-ga4-script';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }

  function save(value) {
    choice = value;
    try { localStorage.setItem(key, JSON.stringify({value, until: Date.now() + 180 * 86400000})); } catch (_) {}
  }

  function clearAnalyticsCookies() {
    let cookies;
    try { cookies = document.cookie.split(';'); } catch (_) { return; }
    for (const cookie of cookies) {
      const name = cookie.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of ['', '; domain=' + location.hostname, '; domain=anwartihama.com']) {
        try { document.cookie = name + '=; Max-Age=0; path=/' + domain + '; SameSite=Lax; Secure'; } catch (_) {}
      }
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    #atlt-analytics-panel[hidden] { display:none !important; }
    #atlt-analytics-panel { position:fixed; z-index:10000; bottom:20px; left:20px; width:min(395px,calc(100vw - 40px)); box-sizing:border-box; padding:18px; color:#1b1f26; background:#fff; border:1px solid #007d95; border-radius:12px; box-shadow:0 8px 28px #14191f40; font:inherit; }
    #atlt-analytics-panel h2 { margin:0 0 7px; font-size:1.05rem; color:#1b1f26; }
    #atlt-analytics-panel p { margin:0 0 12px; font-size:.875rem; line-height:1.5; color:#334155; }
    #atlt-analytics-panel a { color:#006477; text-decoration:underline; }
    #atlt-analytics-panel .atlt-consent-actions { display:flex; flex-wrap:wrap; gap:8px; }
    #atlt-analytics-panel button { flex:1; border:1px solid #1b1f26; background:#1b1f26; color:#fff; border-radius:6px; font:inherit; font-size:.85rem; font-weight:600; padding:9px 10px; cursor:pointer; }
    #atlt-analytics-panel button:focus-visible, #atlt-analytics-settings:focus-visible { outline:3px solid #007d95; outline-offset:3px; }
    #atlt-analytics-settings { background:none; border:0; padding:0; font:inherit; color:inherit; text-decoration:underline; cursor:pointer; }
    @media(max-width:600px) { #atlt-analytics-panel { bottom:76px; left:12px; width:calc(100vw - 24px); padding:14px; } }
  `;
  document.head.appendChild(style);
  const panel = document.createElement('section');
  panel.id = 'atlt-analytics-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'atlt-consent-title');
  const isArabic = document.documentElement.lang === 'ar';
  panel.innerHTML = isArabic ? `<h2 id="atlt-consent-title">تفضيلات تحليلات الموقع</h2>
    <p>هل تسمح باستخدام ملفات تعريف الارتباط الاختيارية لـ Google Analytics لفهم الصفحات المفيدة وتحسين الموقع؟ لن يؤثر اختيارك على إمكانية الوصول. <a href="/ar/privacy.html">إشعار الخصوصية</a>.</p>
    <div class="atlt-consent-actions"><button type="button" data-choice="deny">رفض التحليلات</button><button type="button" data-choice="allow">السماح بالتحليلات</button></div>` : `<h2 id="atlt-consent-title">Website analytics preferences</h2>
    <p>May we use optional Google Analytics cookies to understand which pages are useful and improve this website? Your choice will not affect access. <a href="/privacy.html">Privacy notice</a>.</p>
    <div class="atlt-consent-actions"><button type="button" data-choice="deny">Decline analytics</button><button type="button" data-choice="allow">Allow analytics</button></div>`;
  document.body.appendChild(panel);

  const settings = document.createElement('button');
  settings.id = 'atlt-analytics-settings';
  settings.type = 'button';
  settings.textContent = isArabic ? 'تفضيلات التحليلات' : 'Analytics preferences';
  settings.setAttribute('aria-controls', panel.id);
  settings.setAttribute('aria-expanded', 'false');
  const footer = document.querySelector('.footer-bottom span:last-child') || document.querySelector('footer');
  if (footer) { footer.appendChild(document.createTextNode(' \u00b7 ')); footer.appendChild(settings); }
  else { document.body.appendChild(settings); }
  function show() { panel.hidden = false; settings.setAttribute('aria-expanded', 'true'); }
  function hide() { panel.hidden = true; settings.setAttribute('aria-expanded', 'false'); }
  settings.addEventListener('click', function () { if (panel.hidden) { show(); panel.querySelector('button').focus(); } else hide(); });
  panel.addEventListener('click', function (event) {
    const button = event.target.closest('button[data-choice]');
    if (!button) return;
    const value = button.dataset.choice;
    save(value);
    hide();
    if (value === 'allow') { startAnalytics(); }
    else {
      window[disableKey] = true;
      clearAnalyticsCookies();
      if (started) location.reload();
    }
  });
  document.querySelectorAll('[data-atlt-analytics-preferences]').forEach(function (button) {
    button.addEventListener('click', function () { show(); panel.querySelector('button').focus(); });
  });
  if (choice === 'allow') startAnalytics();
  else if (choice === null) show();
})();

// Photometric branding: replace the footer image only after its replacement loads.
(function upgradeFooterBrand() {
  for (const brand of document.querySelectorAll('.footer-brand')) {
    const current = brand.querySelector('img');
    if (!current || brand.classList.contains('has-dark-logo')) continue;
    const next = new Image();
    next.alt = current.alt;
    next.className = current.className;
    next.decoding = 'async';
    next.onload = function () {
      if (!next.naturalWidth || !next.naturalHeight || current.parentNode !== brand) return;
      next.width = next.naturalWidth;
      next.height = next.naturalHeight;
      current.replaceWith(next);
      brand.classList.add('has-dark-logo');
    };
    next.onerror = function () {
      // Preserve the original light-background logo and its white backing.
    };
    next.src = new URL('logo-footer.png', current.src).href;
  }
})();

;(()=>{
 const links=document.querySelector('footer .footer-links');
 if(!links||links.querySelector('a[href$=".pdf"]'))return;
 const ar=document.documentElement.lang==='ar';
 const a=document.createElement('a');
 a.href='/assets/documents/anwar-tihama-'+(ar?'ar':'en')+'.pdf';
 a.target='_blank';a.rel='noopener';a.type='application/pdf';
 a.textContent=ar?'عرض ملف الخدمات والإمكانات (PDF) ↗':'View capabilities (PDF) ↗';
 links.append(a);
})();

;(()=>{if(document.documentElement.lang!=='ar')return;
document.querySelectorAll('a[href]').forEach(a=>{
 if(a.origin!==location.origin||!['/standards.html','/knowledge.html'].includes(a.pathname))return;
 a.pathname='/ar'+a.pathname;a.hreflang='ar';a.removeAttribute('title');
 a.querySelectorAll('small,.lang-note').forEach(x=>x.remove());
 a.textContent=a.textContent.replace(/\s*\(?(?:بالإنجليزية|EN)\)?\s*$/,'');
})})();

;(()=>{
 const slug=location.pathname.split('/').pop();
 if(!location.pathname.startsWith('/knowledge/')||!["dialux-study.html", "warehouse-lighting.html", "lighting-fundamentals.html", "lux-levels.html", "glare-maintenance.html", "colour-and-optics.html", "ip-ik.html", "led-testing.html", "photometric-files.html", "street-pole-spacing.html", "facade-lighting.html", "emergency-lighting.html", "workplace-standards.html", "road-lighting-classes.html", "hcis-lighting.html", "iec-60079.html", "hazardous-zones.html", "gas-dust-groups.html", "ex-certification.html", "ex-selection.html", "dali-design.html", "dali-schedule.html", "smart-street-lighting.html", "lighting-controls.html", "solar-lighting.html", "solar-sizing.html", "solar-controllers.html", "lighting-survey.html", "energy-and-payback.html", "electrical-lighting.html", "tender-documentation.html"].includes(slug))return;
 const lead=document.querySelector('main h1');if(!lead)return;
 const row=document.createElement('div');row.style.cssText='display:flex;gap:20px;flex-wrap:wrap;margin:18px 0';
 for(const lang of ['en','ar']){const a=document.createElement('a');a.href=(lang==='ar'?'/ar':'')+'/guides/'+slug;a.lang=lang;a.className='textlink';a.textContent=lang==='ar'?'الدليل التفاعلي بالعربية':'Interactive guide & calculator →';row.append(a)}lead.after(row)
})();
