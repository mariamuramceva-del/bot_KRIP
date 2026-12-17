(() => {
  'use strict';
  if (document.getElementById('kripDemoWidget')) return;
  const style = document.createElement('style');
  style.textContent = `
    .krip-demo-widget{position:fixed;left:18px;bottom:18px;z-index:1050;font-family:inherit;color:#f7f3ff;display:flex;flex-direction:column-reverse;align-items:flex-start}
    .krip-demo-launch{display:flex;align-items:center;gap:10px;border:1px solid #b69aff88;border-radius:16px;padding:12px 16px;background:linear-gradient(120deg,#6d28d9,#be185d);color:#fff;font-weight:900;cursor:pointer;box-shadow:0 12px 38px #0008;transition:.25s}
    .krip-demo-launch:hover{transform:translateY(-3px);filter:brightness(1.12)}
    .krip-demo-launch .pulse{width:9px;height:9px;border-radius:50%;background:#86efac;box-shadow:0 0 12px #86efac}
    .krip-demo-panel{display:none;width:min(410px,calc(100vw - 28px));max-height:min(78vh,730px);overflow:hidden;margin-bottom:12px;border:1px solid #a78bfa66;border-radius:20px;background:linear-gradient(145deg,#191329f5,#0b0914f7);box-shadow:0 24px 80px #000b;backdrop-filter:blur(18px)}
    .krip-demo-panel.open{display:flex;flex-direction:column;animation:kripWidgetIn .34s cubic-bezier(.2,.85,.25,1.12)}
    @keyframes kripWidgetIn{0%{opacity:0;transform:translateY(-18px) scale(.95);filter:blur(6px)}70%{opacity:1;transform:translateY(2px) scale(1.01);filter:blur(0)}100%{opacity:1;transform:none}}
    .krip-demo-panel.closing{display:flex;animation:kripWidgetOut .24s ease forwards;pointer-events:none}
    @keyframes kripWidgetOut{to{opacity:0;transform:translateY(-12px) scale(.97);filter:blur(4px)}}
    .krip-demo-head{padding:17px 18px 13px;border-bottom:1px solid #ffffff18;background:linear-gradient(110deg,#31185a,#211126)}
    .krip-demo-headrow{display:flex;align-items:center;justify-content:space-between;gap:12px}
    .krip-demo-brand{font-size:17px;font-weight:950;letter-spacing:1.5px}.krip-demo-brand span{color:#c4b5fd}
    .krip-demo-sub{margin-top:5px;color:#c4b5fd;font-size:11px}
    .krip-demo-close{width:31px;height:31px;border:1px solid #ffffff24;border-radius:9px;background:#ffffff12;color:white;font-size:20px;cursor:pointer}
    .krip-demo-search{width:100%;margin-top:13px;padding:10px 12px;border:1px solid #ffffff20;border-radius:10px;background:#0b0915;color:white;outline:none}
    .krip-demo-search:focus{border-color:#a78bfa}
    .krip-demo-cats{display:flex;gap:7px;overflow:auto;padding:12px 14px 5px;scrollbar-width:thin}
    .krip-demo-cat{white-space:nowrap;border:1px solid #ffffff20;border-radius:30px;padding:7px 10px;background:#171126;color:#c9c1d9;font-size:11px;font-weight:800;cursor:pointer}
    .krip-demo-cat.active,.krip-demo-cat:hover{background:#5b2c91;border-color:#c4b5fd;color:#fff}
    .krip-demo-list{overflow:auto;padding:10px 14px 15px;display:grid;gap:8px}
    .krip-demo-item{display:flex;align-items:center;gap:11px;width:100%;text-align:left;padding:11px 12px;border:1px solid #ffffff14;border-radius:12px;background:#ffffff08;color:#fff;cursor:pointer;transition:.22s}
    .krip-demo-item:hover{background:#8b5cf629;border-color:#a78bfa88;transform:translateX(3px)}
    .krip-demo-icon{width:34px;height:34px;display:grid;place-items:center;flex:none;border-radius:10px;background:#8b5cf626;font-size:19px}
    .krip-demo-copy{min-width:0;flex:1}.krip-demo-copy b{display:block;font-size:12px}
    .krip-demo-copy small{display:block;margin-top:3px;color:#aaa3c1;font-size:10px;line-height:1.4}
    .krip-demo-arrow{color:#c4b5fd;font-size:18px}
    .krip-demo-foot{padding:10px 14px;border-top:1px solid #ffffff14;color:#9189a8;font-size:10px;line-height:1.5}
    .krip-demo-discord{padding:13px 14px 5px;background:#313338;font:12px system-ui;color:#dbdee1}
    .krip-demo-discord .server{font-weight:800;font-size:13px;color:#fff;margin-bottom:8px}
    .krip-demo-discord .message{background:#2b2d31;border-left:4px solid #5865f2;padding:12px;border-radius:4px}
    .krip-demo-discord .message strong{display:block;font-size:14px;color:#fff;margin-bottom:5px}
    .krip-demo-discord .message p{margin:0;color:#b5bac1;line-height:1.5}
    .krip-demo-botbuttons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:12px 14px 15px}
    .krip-demo-botbutton{min-height:40px;border:1px solid #a78bfa45;border-radius:10px;background:linear-gradient(135deg,#251b3b,#171126);color:#f7f3ff;font-size:11px;font-weight:800;cursor:pointer;transition:.2s}
    .krip-demo-botbutton:hover{transform:translateY(-2px);border-color:#c4b5fd;background:#4b2b73}
    .krip-demo-botbutton.primary{background:linear-gradient(135deg,#5b2c91,#7c2d76)}
    .krip-demo-back{margin:0 14px 13px;border:1px solid #ffffff25;background:#ffffff0b;color:#c4b5fd;border-radius:10px;padding:9px;cursor:pointer}
    @media(max-width:600px){.krip-demo-widget{left:10px;bottom:10px}.krip-demo-launch{padding:11px 13px}.krip-demo-panel{max-height:73vh}}
    @media(prefers-reduced-motion:reduce){.krip-demo-launch,.krip-demo-item,.krip-demo-panel{transition:none;animation:none!important}}
  `;
  document.head.appendChild(style);
  const mainButtons = [
    ['🏠','Основные','Основные команды и функции'],['🎲','Рандомайзер','Рандомайзер'],
    ['💰','Экономика','Виртуальная экономика'],['🎰','Казино','Панель казино'],
    ['🎵','Музыка','Музыка'],['🎭','Пранк','Пранк'],['🛡️','Модерация','Модерация и управление'],
    ['🏆','ЛидерИгр','ЛидерИгр'],['💬','ЛидерСМС','ЛидерСМС'],['🛟','Хелпер','Модерация и управление'],
    ['🎁','Ежедневный бонус','Ежедневный бонус']
  ];
  const casinoButtons = [
    ['🎡','Рулетка','Рулетка'],['🃏','21 / Блэкджек','Блэкджек'],['✊','Камень-ножницы-бумага','Камень-ножницы-бумага'],
    ['🔐','Админ казино','Админ казино'],['💰','Баланс','Виртуальная экономика'],['🎲','Кости','Кости'],
    ['🎰','Слоты','Слоты'],['💣','Мины','Мины'],['🧰','Три сундука','Три сундука'],
    ['🎮','Мультиплеер','Мультиплеер'],['↩️','Назад в главную панель','Главная панель']
  ];
  const root=document.createElement('div');root.className='krip-demo-widget';root.id='kripDemoWidget';
  root.innerHTML=`
    <button class="krip-demo-launch" type="button" aria-expanded="false" aria-controls="kripDemoPanel"><span class="pulse"></span> Главная панель KRIP <span aria-hidden="true">⌄</span></button>
    <div class="krip-demo-panel" id="kripDemoPanel" aria-hidden="true">
      <div class="krip-demo-head"><div class="krip-demo-headrow"><div><div class="krip-demo-brand">KRIP <span>BOT MENU</span></div><div class="krip-demo-sub">Макет настоящего меню бота · нажми на кнопку</div></div><button class="krip-demo-close" type="button" aria-label="Закрыть панель">×</button></div><input class="krip-demo-search" id="kripDemoSearch" type="search" placeholder="Найти раздел или кнопку…" autocomplete="off"></div>
      <div class="krip-demo-discord"><div class="server">KRIP BOT <span style="color:#9be7bd">APP</span></div><div class="message"><strong>🏠 Главная панель KRIP</strong><p>Выбери категорию или действие. Интерфейс повторяет структуру меню в Discord.</p></div></div>
      <div class="krip-demo-cats" id="kripDemoCats"><button class="krip-demo-cat active" data-view="main">Главная</button><button class="krip-demo-cat" data-view="casino">Казино</button><button class="krip-demo-cat" data-view="commands">Команды</button></div>
      <div class="krip-demo-list" id="kripDemoList"></div><div class="krip-demo-foot">Это интерактивная демонстрация сайта. Нажатия не выполняют команды в Discord и не изменяют баланс.</div>
    </div>`;
  document.body.appendChild(root);
  const panel=root.querySelector('#kripDemoPanel'),launch=root.querySelector('.krip-demo-launch'),search=root.querySelector('#kripDemoSearch'),list=root.querySelector('#kripDemoList');
  let view='main',timer=null;
  const findData=(title)=>Array.isArray(window.data)?window.data.find(x=>x.title===title):null;
  function showDemo(title,icon,desc){
    const item=findData(title)||{type:'panel',icon,title,desc,full:desc+' Это демонстрационное окно сайта, а не работающая команда Discord.',items:[['Пример кнопки','Макет отображения функции.'],['Взаимодействие','Показывает переход к соответствующему разделу.'],['Статус','Для реального действия бот должен быть запущен в Discord.']]};
    if(typeof window.openModal==='function')window.openModal(item);
    else {const target=document.querySelector('[data-open]');if(target)target.click();}
  }
  function render(){
    const q=search.value.trim().toLocaleLowerCase('ru');
    list.innerHTML='';
    const items=view==='casino'?casinoButtons:view==='commands'?[['📋','Полный список команд','Команды']]:mainButtons;
    items.filter(x=>(x[1]+' '+x[2]).toLocaleLowerCase('ru').includes(q)).forEach(x=>{
      const b=document.createElement('button');b.className='krip-demo-item';b.type='button';
      b.innerHTML='<span class="krip-demo-icon">'+x[0]+'</span><span class="krip-demo-copy"><b>'+x[1]+'</b><small>'+x[2]+'</small></span><span class="krip-demo-arrow">›</span>';
      b.addEventListener('click',()=>{
        if(view==='commands'){const el=document.getElementById('real-commands');if(el)el.scrollIntoView({behavior:'smooth'});closePanel();return;}
        if(view==='casino'&&x[1]==='Назад в главную панель'){view='main';search.value='';render();return;}
        if(view==='main'&&x[1]==='Казино'){view='casino';search.value='';render();return;}
        showDemo(x[2],x[0],x[2]);
      });list.appendChild(b);
    });
    if(!list.children.length){const empty=document.createElement('div');empty.className='krip-demo-foot';empty.textContent='Ничего не найдено.';list.appendChild(empty);}
  }
  function setView(next){view=next;search.value='';root.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===next));render();}
  root.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  function closePanel(){if(!panel.classList.contains('open'))return;panel.classList.remove('closing');panel.classList.add('closing');panel.setAttribute('aria-hidden','true');launch.setAttribute('aria-expanded','false');clearTimeout(timer);timer=setTimeout(()=>panel.classList.remove('open','closing'),250);}
  launch.addEventListener('click',()=>{clearTimeout(timer);if(panel.classList.contains('open')&&!panel.classList.contains('closing')){closePanel();return;}panel.classList.remove('closing');panel.classList.add('open');panel.setAttribute('aria-hidden','false');launch.setAttribute('aria-expanded','true');search.focus();});
  root.querySelector('.krip-demo-close').addEventListener('click',closePanel);search.addEventListener('input',render);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel();});
  render();
})();