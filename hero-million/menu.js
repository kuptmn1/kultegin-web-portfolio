const root=document.querySelector('#entrance'), panel=document.querySelector('#panel');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const video=root.querySelector('video');
function motion(){
  if(document.hidden || reduced.matches || navigator.connection?.saveData){video.pause();return;}
  if(!video.getAttribute('src')) video.src='./media/yard.mp4';
  video.play().catch(()=>{});
}
reduced.addEventListener('change',motion);
document.addEventListener('visibilitychange',motion);
motion();
let draft=Depot.store.get('depot.draft') || '', gender=Depot.hero()?.gender || '';
let appearance=Looks.clean(Depot.hero()?.appearance,gender), editing=false, editorEpoch=0;
let entering=false;
const arrow='<span aria-hidden="true" class="arrow">→</span>';
function show(view,html) {
  root.dataset.view=view;
  panel.innerHTML=html;
  panel.scrollTop=0;
  const profile=document.querySelector('#profile-label');
  profile.textContent=Depot.hero()?.name || '';
  profile.hidden=view!=='home';
  profile.onclick=()=>{const person=Depot.hero();gender=person.gender;draft=person.name;editing=true;appearance=Looks.clean(person.appearance,gender);studio();};
}
function nameScreen(){
  show('name','<h1>Имя героя</h1><form><label class="sr" for="hero-name">Имя персонажа</label><input id="hero-name" name="character" type="text" autocomplete="off" maxlength="24" required placeholder="Введи имя" enterkeyhint="next"><p class="error" role="alert" hidden></p><button class="button primary">Дальше'+arrow+'</button></form>');
  const input=panel.querySelector('input');input.value=draft;
  panel.querySelector('form').onsubmit=e=>{
    e.preventDefault(); draft=input.value.trim().replace(/\s+/g,' ');
    if(!draft){const err=panel.querySelector('.error');err.hidden=false;err.textContent='Введи имя персонажа.';input.focus();return;}
    Depot.store.put('depot.draft',draft); document.activeElement.blur();genderScreen();
  };
}
function genderScreen(){
  show('gender','<h1>Выбери пол</h1><div class="candidates" role="group" aria-label="Пол персонажа">'+[['m','Мужской'],['f','Женский']].map(([id,text])=>'<button class="candidate" data-g="'+id+'" aria-pressed="'+(gender===id)+'"><img src="./media/portrait-'+id+'.webp" alt=""><span>'+text+'</span></button>').join('')+'</div><button class="button primary" id="create">Настроить внешность'+arrow+'</button><p class="error" role="alert" hidden>Сначала выбери персонажа.</p><button class="back">← Изменить имя</button>');
  panel.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{gender=b.dataset.g;panel.querySelectorAll('[data-g]').forEach(x=>x.setAttribute('aria-pressed',x===b));panel.querySelector('.error').hidden=true;});
  panel.querySelector('#create').onclick=()=>{
    if(!gender){panel.querySelector('.error').hidden=false;return;}
    appearance=Looks.clean(appearance,gender);studio();
  };
  panel.querySelector('.back').onclick=nameScreen;
}
function studio(){
  show('studio','<h1>Внешность</h1><div class="portrait-stage"><canvas id="portrait" width="352" height="352" aria-label="Предпросмотр выбранной внешности"></canvas></div><label class="sr" for="feature">Черта персонажа</label><select id="feature"></select><div class="variants" role="group" aria-label="Варианты"></div><div class="selected-name"></div><button class="button primary" id="finish">Готово</button><button class="back"></button>');
  const select=panel.querySelector('#feature'), strip=panel.querySelector('.variants'), portrait=panel.querySelector('#portrait'),finish=panel.querySelector('#finish');
  for(const k of Looks.keys(gender))select.add(new Option(Looks.names[k][0],k));
  async function preview(){
    const id=++editorEpoch;finish.disabled=true;
    try {
      const picture=await Looks.paint(gender,appearance);
      if(id!==editorEpoch || !portrait.isConnected)return;
      portrait.getContext('2d').drawImage(picture.canvas,0,0);finish.disabled=false;
    }catch{if(id===editorEpoch && portrait.isConnected){panel.querySelector('.selected-name').textContent='Портрет не загрузился. Нажми на вариант ещё раз.';}}
  }
  function options(){
    const k=select.value;strip.replaceChildren();
    Looks.choices(gender,k).forEach((label,n)=>{
      const b=document.createElement('button');b.type='button';b.dataset.variant=n;b.setAttribute('aria-label',label);
      b.setAttribute('aria-pressed',appearance[k]===n);
      if(k==='iris'||k==='tint'){b.style.setProperty('--swatch',(k==='iris'?Looks.eyes:Looks.hairColors)[n]);b.className='swatch';}
      else {b.className='sample';b.style.backgroundImage='url(./media/identity/'+gender+'-'+k+'.webp)';b.style.backgroundPosition=(n*100/9)+'% center';}
      b.title=label;b.onclick=()=>{appearance[k]=n;options();preview();};strip.appendChild(b);
    });
    const active=strip.children[appearance[k]];
    strip.scrollLeft=active.offsetLeft-strip.offsetLeft-strip.clientWidth/2+active.offsetWidth/2;
    panel.querySelector('.selected-name').textContent=Looks.choices(gender,k)[appearance[k]]+' · '+(appearance[k]+1)+'/10';
  }
  select.onchange=options;options();preview();
  finish.onclick=()=>{Depot.store.put('depot.hero',{...Depot.hero(),name:draft,gender,outfit:'work-jacket',appearance:{...appearance}});editing=false;home();};
  const back=panel.querySelector('.back');back.textContent=editing?'Отмена':'← Выбор пола';back.onclick=()=>{editorEpoch++;if(editing){editing=false;home();}else genderScreen();};
}
function play(hash){
  if(entering)return;
  entering=true;root.classList.add('entering');
  const link=new URL('./play.html',location.href);link.hash=hash;
  setTimeout(()=>location.assign(link.href),reduced.matches?0:480);
}
function home(){
  const save=Depot.saved();
  if(save)Depot.remember(save,save.elapsed || 0);
  const bonus=dailyBonus();
  show('home','<p class="eyebrow">Зимний склад</p><h1>Путь героя</h1><div class="actions"><button id="start" class="button primary">Начать игру'+arrow+'</button><button id="levels" class="button">Выбор уровня</button></div><p class="menu-foot"></p>');
  panel.querySelector('.menu-foot').textContent=save?'Сохранено · '+Depot.worlds[save.world||'dorm'].title+' · уровень '+(Depot.stageNumber(save.world||'dorm',save.ch,save.i)+1):'Энергия · '+metaE()+(bonus?'  /  Бонус за вход +'+bonus.bonus:'');
  panel.querySelector('#start').onclick=()=>play(save?'resume':'dorm/1');
  panel.querySelector('#levels').onclick=()=>levels(save?.world || 'dorm');
}
function levels(world){
  show('levels','<p class="eyebrow">Карта прохождения</p><h1>Выбор уровня</h1><label for="campaign">История</label><select id="campaign"></select><div class="level-list"></div><button class="back">← Главное меню</button>');
  const picker=panel.querySelector('select');
  Depot.order.forEach(id=>{const o=new Option(id==='dorm'?'Зимний склад · Общежитие':Depot.worlds[id].title,id);o.disabled=!Depot.available(id,0);picker.add(o);});
  picker.add(new Option('Кейс дня','daily'));
  picker.value=world;picker.onchange=()=>picker.value==='daily'?play('daily'):levels(picker.value);
  const list=panel.querySelector('.level-list');
  Depot.worlds[world].stages.forEach((step,n)=>{
    const b=document.createElement('button');b.className='level';b.disabled=!Depot.available(world,n);
    const status=b.disabled?'Закрыт':n<(Depot.map()[world]??0)?'Пройден':'Открыт';
    b.innerHTML='<span>'+String(n+1).padStart(2,'0')+'</span><span></span><small>'+status+'</small>';
    b.children[1].textContent=step.title;b.onclick=()=>play(world+'/'+(n+1));list.append(b);
  });
  if(world==='dorm' && !Depot.available('sf',0)){
    const hint=document.createElement('p');hint.className='menu-foot';hint.textContent='Другие истории откроются после первого решения.';list.after(hint);
  }
  panel.querySelector('.back').onclick=home;
}
function boot(){
  entering=false;root.classList.remove('entering');
  const old=Depot.hero();
  if(!old){nameScreen();return;}
  if(!old.appearance){draft=old.name;gender=old.gender;editing=true;studio();return;}
  home();
}
if(['#overview','#chapters','#journal','#game'].includes(location.hash) && document.body.dataset.prototype)location.replace(document.body.dataset.prototype+location.hash);
else boot();
addEventListener('pageshow',e=>{if(e.persisted)boot()});
