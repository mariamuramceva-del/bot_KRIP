(() => {
  'use strict';
  if (document.getElementById('kripDemoWidget')) return;

  const style = document.createElement('style');
  style.textContent = `
    .krip-demo-widget{position:fixed;left:18px;top:82px;z-index:1050;display:flex;flex-direction:column;align-items:flex-start;gap:10px;font-family:inherit;color:#f7f3ff}
    .krip-demo-launch{order:1;display:flex;align-items:center;gap:10px;border:1px solid #b69aff88;border-radius:16px;padding:12px 16px;background:linear-gradient(120deg,#6d28d9,#be185d);color:#fff;font-weight:900;cursor:pointer;box-shadow:0 12px 38px #0008;transition:.2s}
    .krip-demo-launch:hover{transform:translateY(-3px);filter:brightness(1.12)}
    .krip-demo-launch .pulse{width:9px;height:9px;border-radius:50%;background:#86efac;box-shadow:0 0 12px #86efac}
    .krip-demo-panel{display:none;order:2;width:min(380px,calc(100vw - 28px));max-height:min(76vh,690px);overflow:hidden;margin-top:0;margin-bottom:0;border:1px solid #a78bfa66;border-radius:20px;background:linear-gradient(145deg,#191329f5,#0b0914f7);box-shadow:0 24px 80px #000b;backdrop-filter:blur(18px)}
    .krip-demo-panel.open{display:flex;flex-direction:column;animation:kripWidgetIn .2s ease}
    @keyframes kripWidgetIn{from{opacity:0;transform:translateY(-14px) scale(.96);filter:blur(5px)}to{opacity:1;transform:none;filter:blur(0)}}
    .krip-demo-panel.closing{display:flex;animation:kripWidgetOut .18s ease forwards;pointer-events:none}
    @keyframes kripWidgetOut{to{opacity:0;transform:translateY(-10px) scale(.97);filter:blur(4px)}}
    .krip-demo-head{padding:17px 18px 13px;border-bottom:1px solid #ffffff18;background:linear-gradient(110deg,#31185a,#211126)}
    .krip-demo-headrow{display:flex;align-items:center;justify-content:space-between;gap:12px}
    .krip-demo-brand{font-size:17px;font-weight:950;letter-spacing:1.5px}
    .krip-demo-brand span{color:#c4b5fd}
    .krip-demo-sub{margin-top:5px;color:#c4b5fd;font-size:11px}
    .krip-demo-close{width:31px;height:31px;border:1px solid #ffffff24;border-radius:9px;background:#ffffff12;color:white;font-size:20px;cursor:pointer}
    .krip-demo-search{width:100%;margin-top:13px;padding:10px 12px;border:1px solid #ffffff20;border-radius:10px;background:#0b0915;color:white;outline:none}
    .krip-demo-search:focus{border-color:#a78bfa}
    .krip-demo-cats{display:flex;gap:7px;overflow:auto;padding:12px 14px 5px;scrollbar-width:thin}
    .krip-demo-cat{white-space:nowrap;border:1px solid #ffffff20;border-radius:30px;padding:7px 10px;background:#171126;color:#c9c1d9;font-size:11px;font-weight:800;cursor:pointer}
    .krip-demo-cat.active,.krip-demo-cat:hover{background:#5b2c91;border-color:#c4b5fd;color:#fff}
    .krip-demo-list{overflow:auto;padding:10px 14px 15px;display:grid;gap:8px}
    .krip-demo-item{display:flex;align-items:center;gap:11px;width:100%;text-align:left;padding:11px 12px;border:1px solid #ffffff14;border-radius:12px;background:#ffffff08;color:#fff;cursor:pointer;transition:.18s}
    .krip-demo-item:hover{background:#8b5cf629;border-color:#a78bfa88;transform:translateX(2px)}
    .krip-demo-icon{width:34px;height:34px;display:grid;place-items:center;flex:none;border-radius:10px;background:#8b5cf626;font-size:19px}
    .krip-demo-copy{min-width:0;flex:1}
    .krip-demo-copy b{display:block;font-size:12px}
    .krip-demo-copy small{display:block;margin-top:3px;color:#aaa3c1;font-size:10px;line-height:1.4}
    .krip-demo-arrow{color:#c4b5fd;font-size:18px}
    .krip-demo-foot{padding:10px 14px;border-top:1px solid #ffffff14;color:#9189a8;font-size:10px;line-height:1.5}
    @media(max-width:600px){.krip-demo-widget{left:10px;top:72px}.krip-demo-launch{padding:11px 13px}.krip-demo-panel{max-height:70vh}}
    @media(prefers-reduced-motion:reduce){.krip-demo-launch,.krip-demo-item{transition:none}.krip-demo-panel.open{animation:none}}
  `;
  document.head.appendChild(style);

  const groups = [
    {label:'Всё', keys:null},
    {label:'Экономика', keys:['Виртуальная экономика','Ежедневный бонус','Магазин и предметы','Профиль игрока']},
    {label:'Игры', keys:['Мины','Кости','Слоты','Три сундука','Мультиплеер','Общая система ставок']},
    {label:'Рейтинги', keys:['ЛидерИгр','ЛидерСМС']},
    {label:'Управление', keys:['Модерация и управление','Активность чата','Главная панель','Панель казино','Основные команды и функции']}
  ];

  const root = document.createElement('div');
  root.className = 'krip-demo-widget';
  root.id = 'kripDemoWidget';
  root.innerHTML = `
    <div class="krip-demo-panel" id="kripDemoPanel" aria-hidden="true">
      <div class="krip-demo-head">
        <div class="krip-demo-headrow">
          <div><div class="krip-demo-brand">KRIP <span>LIVE DEMO</span></div><div class="krip-demo-sub">Интерактивная витрина возможностей бота</div></div>
          <button class="krip-demo-close" type="button" aria-label="Закрыть виджет">×</button>
        </div>
        <input class="krip-demo-search" id="kripDemoSearch" type="search" placeholder="Найти функцию или игру…" autocomplete="off">
      </div>
      <div class="krip-demo-cats" id="kripDemoCats"></div>
      <div class="krip-demo-list" id="kripDemoList"></div>
      <div class="krip-demo-foot">Нажми на функцию, чтобы открыть её отдельную демонстрацию. Данные в примерах тестовые — реальные операции выполняются в Discord.</div>
    </div>
    <button class="krip-demo-launch" type="button" aria-expanded="false" aria-controls="kripDemoPanel"><span class="pulse"></span> Попробовать KRIP <span aria-hidden="true">↗</span></button>
  `;
  document.body.appendChild(root);

  const panel = root.querySelector('#kripDemoPanel');
  const launch = root.querySelector('.krip-demo-launch');
  const search = root.querySelector('#kripDemoSearch');
  const cats = root.querySelector('#kripDemoCats');
  const list = root.querySelector('#kripDemoList');
  let activeGroup = 0;
  let closeTimer = null;
  function closePanel() {
    if (!panel.classList.contains('open')) return;
    panel.classList.remove('closing');
    panel.classList.add('closing');
    panel.setAttribute('aria-hidden', 'true');
    launch.setAttribute('aria-expanded', 'false');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => { panel.classList.remove('open', 'closing'); }, 190);
  }

  function availableData() {
    return Array.isArray(data) ? data : [];
  }
  function renderCats() {
    cats.innerHTML = '';
    groups.forEach((group, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'krip-demo-cat' + (index === activeGroup ? ' active' : '');
      button.textContent = group.label;
      button.addEventListener('click', () => { activeGroup = index; renderCats(); renderItems(); });
      cats.appendChild(button);
    });
  }
  function renderItems() {
    const query = search.value.trim().toLocaleLowerCase('ru');
    const group = groups[activeGroup];
    const items = availableData().filter(item =>
      (!group.keys || group.keys.includes(item.title)) &&
      (!query || (item.title + ' ' + item.desc).toLocaleLowerCase('ru').includes(query))
    );
    list.innerHTML = '';
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'krip-demo-foot';
      empty.textContent = 'Ничего не найдено. Попробуй другое название.';
      list.appendChild(empty);
      return;
    }
    items.forEach(item => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'krip-demo-item';
      const icon = document.createElement('span');
      icon.className = 'krip-demo-icon';
      icon.textContent = item.icon || '✨';
      const copy = document.createElement('span');
      copy.className = 'krip-demo-copy';
      const title = document.createElement('b');
      title.textContent = item.title;
      const desc = document.createElement('small');
      desc.textContent = item.desc || 'Открыть демонстрацию раздела';
      copy.append(title, desc);
      const arrow = document.createElement('span');
      arrow.className = 'krip-demo-arrow';
      arrow.textContent = '›';
      button.append(icon, copy, arrow);
      button.addEventListener('click', () => {
        if (typeof openModal === 'function') openModal(item);
        else {
          const index = availableData().indexOf(item);
          const card = document.querySelector('[data-open="' + index + '"]');
          if (card) card.click();
        }
      });
      list.appendChild(button);
    });
  }

  launch.addEventListener('click', () => {
    if (closeTimer) clearTimeout(closeTimer);
    if (panel.classList.contains('open') && !panel.classList.contains('closing')) { closePanel(); return; }
    panel.classList.remove('closing');
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    launch.setAttribute('aria-expanded', 'true');
    search.focus();
  });
  root.querySelector('.krip-demo-close').addEventListener('click', () => {
    closePanel();
  });
  search.addEventListener('input', renderItems);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.classList.contains('open')) {
      closePanel();
    }
  });

  renderCats();
  renderItems();
})();