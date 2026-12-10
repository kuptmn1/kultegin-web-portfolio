'use strict';
(() => {
  const scenes = [
    {"id":"start","image":"aerial-v2","floor":0,"label":"С высоты","title":"BURANA<br><em>MALL</em>","description":"От первого взгляда — к каждому из пяти этажей.","alt":"Вид с высоты на пятиэтажный BURANA MALL, площадь и окружающий город","exterior":true,"x":50,"y":50,"endX":50,"endY":49,"zoom":1.035,"mobileX":50},
    {"id":"facade","image":"facade-v2","floor":0,"label":"Архитектура","title":"Ближе<br>к <em>деталям</em>","description":"Пять этажей, стекло, тёплый камень и золотой орнамент фасада.","alt":"Пятиэтажный фасад с объёмной вертикальной вывеской БУ РА НА и золотой плашкой МОЛЛ","exterior":true,"x":50,"y":50,"endX":50,"endY":49,"zoom":1.035,"mobileX":50},
    {"id":"entrance","image":"entrance-v2","floor":0,"label":"Главный вход","title":"Добро<br><em>пожаловать</em>","description":"Прогулка начинается у главного входа.","alt":"Главный вход в пятиэтажный торговый центр под золотым порталом с объёмными буквами БУРАНА МОЛЛ","exterior":true,"x":50,"y":50,"endX":50,"endY":49,"zoom":1.035,"mobileX":50},
    {"id":"atrium","image":"atrium-wide-v2","floor":1,"label":"Первый этаж · Атриум","title":"Свет.<br>Воздух. <em>Масштаб.</em>","description":"Общий взгляд на пространство, которое соединяет пять этажей.","alt":"Первый этаж атриума и четыре галереи над ним под стеклянной крышей","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":50},
    {"id":"market","image":"market-v2","floor":1,"label":"Первый этаж · Базар","title":"Вкус<br><em>каждого дня</em>","description":"Продуктовые ряды и свежие продукты — рядом с атриумом.","alt":"Современный базар на первом этаже пятиэтажного атриума","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":50},
    {"id":"ascent","image":"ascent-1-2","floor":2,"label":"Эскалатор · 1 → 2","title":"Поднимаемся<br>на <em>второй</em>","description":"Первый подъём: от базара к торговым галереям.","alt":"Эскалаторы между первым и вторым этажами с выходом на второй этаж","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":50},
    {"id":"floor-two","image":"gallery-two-v2","floor":2,"label":"Второй этаж · Магазины","title":"Новый этаж.<br><em>Новый ракурс.</em>","description":"Торговая галерея с видом на центральный атриум.","alt":"Галерея второго этажа: первый уровень внизу, третий, четвёртый и пятый выше","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":50},
    {"id":"ascent-two-three","image":"ascent-2-3","floor":3,"label":"Эскалатор · 2 → 3","title":"Ещё выше.<br>На <em>третий.</em>","description":"Следующий подъём ведёт к галерее бутиков.","alt":"Эскалаторы между вторым и третьим этажами с выходом на третий этаж","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":28},
    {"id":"floor-three","image":"boutiques-v2","floor":3,"label":"Третий этаж · Бутики","title":"Вдоль<br><em>витрин</em>","description":"Продолжаем маршрут по галерее бутиков.","alt":"Витрины и галерея третьего этажа с видом на остальные уровни атриума","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":50},
    {"id":"bridges","image":"upper-atrium-v2","floor":3,"label":"Третий этаж · Атриум","title":"Пространство<br><em>связей</em>","description":"Мосты и открытые галереи объединяют пространство.","alt":"Вид с третьего этажа на пять уровней атриума и межэтажные эскалаторы","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":50},
    {"id":"ascent-three-four","image":"ascent-3-4","floor":4,"label":"Эскалатор · 3 → 4","title":"Продолжаем<br>на <em>четвёртом</em>","description":"Поднимаемся ещё на один этаж вдоль открытого атриума.","alt":"Эскалаторы между третьим и четвёртым этажами с выходом на четвёртый этаж","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":15},
    {"id":"floor-four","image":"lounge-v2","floor":4,"label":"Четвёртый этаж · Отдых","title":"Время<br><em>остановиться</em>","description":"Мягкие зоны отдыха между торговыми галереями.","alt":"Зона отдыха на четвёртом этаже: три уровня ниже и пятый этаж выше","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":50},
    {"id":"ascent-four-five","image":"ascent-4-5","floor":5,"label":"Эскалатор · 4 → 5","title":"Последний подъём.<br><em>Пятый этаж.</em>","description":"Выходим на верхний этаж — к еде, кино и семейному отдыху.","alt":"Эскалаторы между четвёртым и пятым этажами, над верхней галереей стеклянная крыша","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":95},
    {"id":"food-court","image":"food-court-v2","floor":5,"label":"Пятый этаж · Фудкорт","title":"Встречаемся<br><em>за столом</em>","description":"Завершаем подъём на этаже еды и развлечений.","alt":"Фудкорт на пятом верхнем этаже с видом на четыре уровня ниже","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":25},
    {"id":"family","image":"family-v2","floor":5,"label":"Пятый этаж · Детская зона","title":"Место<br><em>для игры</em>","description":"Пространство для детей и отдыха всей семьёй.","alt":"Детская игровая зона на пятом этаже под стеклянной крышей","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":60},
    {"id":"cinema","image":"cinema-v2","floor":5,"label":"Пятый этаж · Кинотеатр","title":"Впереди —<br><em>большое кино</em>","description":"Кинофойе, кинобар и входы в залы.","alt":"Фойе кинотеатра на пятом этаже у верхней галереи атриума","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":25},
    {"id":"cafe","image":"cafe-v2","floor":5,"label":"Пятый этаж · Кафе","title":"Кофе<br><em>с видом</em>","description":"Столики у света, зелени и открытого пространства.","alt":"Кафе на пятом этаже у панорамного остекления над четырьмя нижними уровнями","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":75},
    {"id":"terrace","image":"terrace-v2","floor":5,"label":"Пятый этаж · Финальный ракурс","title":"Останемся<br><em>ещё немного</em>","description":"Прогулка по BURANA MALL завершена. К любой зоне можно вернуться через маршрут.","alt":"Верхняя пятая галерея с кафе и панорамным видом на город и горы","x":50,"y":50,"endX":50,"endY":49,"zoom":1.045,"mobileX":76}
  ];
  const $ = id => document.getElementById(id);
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
  const smooth=n=>n*n*(3-2*n);
  const frames=[document.querySelector('.current'),document.querySelector('.next')];
  const images=[$('image-a'),$('image-b')];
  const cache=new Map();
  const dialog=$('route-dialog');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width: 700px)');
  const floorButtons=[...document.querySelectorAll('[data-floor]')];
  let segment=innerHeight*1.3,visual=0,target=0,raf=0,active=-1,renderKey='',viewportWidth=innerWidth,failedPath='';
  const asset=s=>`assets/${narrow.matches&&s.mobile?s.mobile:s.image}.webp`;
  function queue(){if(!raf)raf=requestAnimationFrame(tick);}
  function load(path){
    if(cache.has(path))return cache.get(path);
    const image=new Image(),entry={image,ready:false,error:false};
    cache.set(path,entry);
    image.onload=async()=>{try{await image.decode();}catch{}entry.ready=true;entry.error=false;queue();};
    image.onerror=()=>{entry.error=true;queue();};
    image.src=path;
    return entry;
  }
  function warm(index){[index,index+1,index+2,index-1].filter(i=>i>=0&&i<scenes.length).forEach(i=>load(asset(scenes[i])));}
  function jump(index){
    const n=clamp(index,0,scenes.length-1);
    warm(n);
    if(dialog.open)dialog.close();
    window.scrollTo({top:n*segment,behavior:reduced.matches?'instant':'smooth'});
  }
  function chapter(index){
    if(active===index)return;
    active=index;
    const s=scenes[index];
    $('scene-eyebrow').textContent=`${String(index+1).padStart(2,'0')} / ${s.label.toLocaleUpperCase('ru')}`;
    $('scene-title').innerHTML=s.title;
    $('scene-description').textContent=s.description;
    $('scene-number').textContent=String(index+1).padStart(2,'0');
    $('scene-location').textContent=s.floor?`${s.floor} ЭТАЖ`:'СНАРУЖИ';
    $('scene-status').textContent=`${s.label}. ${s.description}`;
    $('scene-copy').classList.toggle('intro',index===0);
    $('restart').hidden=index!==scenes.length-1;
    $('previous').disabled=index===0;
    $('next').disabled=index===scenes.length-1;
    floorButtons.forEach(button=>{
      const selected=Number(button.dataset.floor)===s.floor;
      button.classList.toggle('active',selected);
      if(selected)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
    });
    document.querySelectorAll('.route-item').forEach((button,i)=>{
      if(i===index)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
    });
  }
  function frameStyle(el,image,s,p){
    const factor=reduced.matches?0:smooth(clamp(p));
    const mobileExterior=narrow.matches&&s.exterior;
    el.classList.toggle('exterior',!!s.exterior);
    image.style.objectPosition=`${narrow.matches?s.mobileX:s.x+(s.endX-s.x)*factor}% ${s.y+(s.endY-s.y)*factor}%`;
    image.style.transform=`scale(${mobileExterior||reduced.matches?1:1+(s.zoom-1)*factor})`;
  }
  function draw(){
    const index=Math.min(scenes.length-1,Math.floor(visual)),local=clamp(visual-index);
    const s=scenes[index],next=scenes[Math.min(index+1,scenes.length-1)];
    const a=load(asset(s)),b=load(asset(next)),key=`${index}-${narrow.matches}`;
    const mix=reduced.matches?0:smooth(clamp((local-.66)/.34));
    if(a.ready){
      if(renderKey!==key){images[0].src=asset(s);images[0].alt=s.alt;renderKey=key;}
      frameStyle(frames[0],images[0],s,local);
      if(b.ready&&index<scenes.length-1){
        if(images[1].getAttribute('src')!==asset(next))images[1].src=asset(next);
        frameStyle(frames[1],images[1],next,0);frames[1].style.opacity=String(mix);
      }else frames[1].style.opacity='0';
      chapter(b.ready&&mix>.5&&index<scenes.length-1?index+1:index);
      const fading=b.ready&&index<scenes.length-1;
      $('scene-copy').style.opacity=reduced.matches?'1':String(fading?1-Math.sin(mix*Math.PI)*.92:1);
      $('scene-copy').style.transform=reduced.matches?'none':`translateY(${fading?Math.sin(mix*Math.PI)*9:0}px)`;
      $('asset-notice').hidden=true;
    }else if(a.error){failedPath=asset(s);$('asset-notice').hidden=false;}
    $('progress-fill').style.width=`${clamp(visual/(scenes.length-1))*100}%`;
    $('scroll-cue').style.opacity=String(clamp(1-visual*1.8));
    $('scroll-cue').style.visibility=visual>.7?'hidden':'visible';
    warm(index);
  }
  function tick(){
    raf=0;
    visual=reduced.matches?target:visual+(target-visual)*.2;
    if(Math.abs(target-visual)<=.001)visual=target;
    draw();if(visual!==target)queue();
  }
  function onScroll(){
    const bottom=document.documentElement.scrollHeight-innerHeight;
    target=bottom>0&&scrollY>=bottom-1?scenes.length-1:clamp(scrollY/segment,0,scenes.length-1);
    queue();
  }
  function layout(preserve){
    const position=preserve?target:clamp(window.scrollY/segment,0,scenes.length-1);
    segment=Math.max(520,innerHeight*1.3);
    $('scroll-track').style.height=`${segment*(scenes.length-1)+innerHeight}px`;
    if(preserve)window.scrollTo({top:position*segment,behavior:'instant'});
    onScroll();
  }
  $('scene-total').textContent=String(scenes.length).padStart(2,'0');
  $('route-list').replaceChildren(...scenes.map((scene,index)=>{
    const button=document.createElement('button');button.className='route-item';
    const number=document.createElement('span');number.textContent=String(index+1).padStart(2,'0');
    const text=document.createElement('strong');text.textContent=scene.label;
    button.append(number,text);button.addEventListener('click',()=>jump(index));return button;
  }));
  $('route-open').addEventListener('click',()=>{dialog.showModal();document.body.style.overflow='hidden';});
  $('route-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{document.body.style.overflow='';});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
  $('tour-home').addEventListener('click',event=>{event.preventDefault();jump(0);});
  $('restart').addEventListener('click',()=>jump(0));
  $('previous').addEventListener('click',()=>jump(active-1));
  $('next').addEventListener('click',()=>jump(active+1));
  floorButtons.forEach(button=>button.addEventListener('click',()=>jump(scenes.findIndex(s=>s.floor===Number(button.dataset.floor)))));
  $('asset-retry').addEventListener('click',()=>{cache.delete(failedPath);load(failedPath);$('asset-notice').hidden=true;});
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',()=>{
    // Mobile address-bar height changes must not move the viewer to another scene.
    if(Math.abs(innerWidth-viewportWidth)>10){viewportWidth=innerWidth;layout(true);renderKey='';queue();}
    else if(!narrow.matches)layout(true);
    else{$('scroll-track').style.height=`${segment*(scenes.length-1)+innerHeight}px`;onScroll();}
  },{passive:true});
  reduced.addEventListener('change',()=>{visual=target;queue();});
  narrow.addEventListener('change',()=>{renderKey='';queue();});
  window.addEventListener('keydown',event=>{
    if(dialog.open||event.altKey||event.ctrlKey||event.metaKey||/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(event.target.tagName))return;
    if(event.key==='ArrowRight'){event.preventDefault();jump(active+1);}
    if(event.key==='ArrowLeft'){event.preventDefault();jump(active-1);}
    if(event.key==='Home'){event.preventDefault();jump(0);}
    if(event.key==='End'){event.preventDefault();jump(scenes.length-1);}
  });
  layout(false);chapter(0);warm(0);queue();
})();
