(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const menu = $('.menu');
  const bar = $('.bar');
  const lang = $('.language');
  const more = $('#publications button.more');
  const labels = [
    ['Gaussian mixture', '高斯混合分布'],
    ['Subspace clustering', '子空间聚类'],
    ['Spatial smoothing', '空间平滑']
  ];
  let figure = 0;
  let zh = false;
  let returnTo = '#about';
  const headerLinks = $$('nav a');
  const sections = headerLinks.map(a => $(a.hash));

  function toggleNav(open) {
    menu.setAttribute('aria-expanded',String(open));
    bar.classList.toggle('open',open);
  }
  menu.addEventListener('click', () => toggleNav(!bar.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) toggleNav(false);
  });
  document.addEventListener('focusin', e => {
    if (!bar.contains(e.target)) toggleNav(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (location.hash === '#cv') location.hash = returnTo;
    else if (bar.classList.contains('open')) {
      toggleNav(false);
      menu.focus();
    }
  });
  function trackSection() {
    if (location.hash === '#cv') return;
    const hit = window.innerHeight + window.scrollY >= root.scrollHeight - 3
      ? sections.length-1
      : sections.reduce((last,section,i) =>
          section.getBoundingClientRect().top <= $('header').offsetHeight + 64 ? i : last, 0);
    headerLinks.forEach((link,i) => {
      if (i === hit && link.getAttribute('aria-current') !== 'location') link.setAttribute('aria-current','location');
      else if (i !== hit && link.getAttribute('aria-current')) link.removeAttribute('aria-current');
    });
    returnTo = headerLinks[hit].hash;
  }
  window.addEventListener('scroll',trackSection,{passive:true});
  window.addEventListener('resize',trackSection);
  function route() {
    if (location.hash === '#cv') {
      $('.back').setAttribute('href',returnTo);
      $('#cv-name').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    } else trackSection();
  }
  window.addEventListener('hashchange',route);
  $('.print').addEventListener('click',()=>window.print());
  more.addEventListener('click', () => {
    const expanded = $('#publications').toggleAttribute('data-expanded');
    more.setAttribute('aria-expanded',String(expanded));
    trackSection();
  });
  root.classList.add('interactive');

  function caption() {
    $('#figure-number').textContent = zh ? '图 '+(figure+1) : 'Fig. '+(figure+1);
    $('#figure-label').textContent = labels[figure][Number(zh)];
    $('#plot').setAttribute('aria-label', zh ? labels[figure][1]+'（模拟数据）' : labels[figure][0]+' illustration, simulated data');
  }
  function language(chinese) {
    zh = chinese;
    root.lang = zh ? 'zh-CN' : 'en';
    $('.switch-text').textContent = zh ? 'EN' : '中文';
    lang.setAttribute('aria-label',zh ? 'Switch to English' : '切换至中文');
    $('#nav').setAttribute('aria-label',zh ? '主导航' : 'Main');
    caption();
    trackSection();
  }
  lang.addEventListener('click', () => {
    language(!zh);
    try { localStorage.setItem('lei-language',root.lang); } catch {}
  });
  try { zh = localStorage.getItem('lei-language') === 'zh-CN'; } catch {}
  language(zh);
  route();

  function move(step) {
    figure = (figure+step+labels.length)%labels.length;
    Figures.figure($('#plot'),figure);
    caption();
  }
  $$('[data-step]').forEach(b=>b.addEventListener('click',()=>move(Number(b.dataset.step))));
  $('#visual').addEventListener('keydown',e=>{
    if(e.key === 'ArrowLeft') move(-1);
    if(e.key === 'ArrowRight') move(1);
  });
  move(0);
  $$('[data-plot]').forEach(Figures.thumbnail);
})();
