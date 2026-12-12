const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const pages=all('main section'),dialog=$('dialog'),vid=$('video');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let page=0,timer,block=0,lastWheel=0,dx=0,dy=0,swipe=false;
all('[data-wa]').forEach(a=>a.href='https://wa.me/996503900504?text='+encodeURIComponent('Кутман, здравствуйте! Хотим обсудить предложение KULTEGIN для InvesCore CA и условия взаимозачёта.'));
function go(i,write=true){
 if(i<0||i>=pages.length||dialog.open)return;
 const focus=pages[page].contains(document.activeElement);
 page=i;document.body.dataset.page=i;
 document.body.classList.add('switching');clearTimeout(timer);timer=setTimeout(()=>document.body.classList.remove('switching'),850);
 pages.forEach((s,k)=>{s.classList.toggle('active',k===i);s.inert=k!==i;if(k===i)s.scrollTop=0});
 if(focus){pages[i].tabIndex=-1;pages[i].focus({preventScroll:true})}
 all('[data-go]').forEach(a=>{if(+a.dataset.go===i)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
 $('.counter b').textContent='0'+(i+1);$('.hint').textContent=i===3?'К началу':'Листайте дальше';
 $('#next').ariaLabel=i===3?'К началу':'Следующий раздел';
 if(write&&location.protocol!=='file:')history.replaceState(null,'','#'+pages[i].id);
}
all('[data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();go(+a.dataset.go)});
$('#next').onclick=()=>go((page+1)%4);
function fromURL(){go(Math.max(0,pages.findIndex(s=>'#'+s.id===location.hash)),false)}
window.addEventListener('hashchange',fromURL);fromURL();
function move(direction){
 const s=pages[page];
 if((direction>0&&s.scrollTop+s.clientHeight<s.scrollHeight-3)||(direction<0&&s.scrollTop>3))return;
 go(page+direction)
}
addEventListener('wheel',e=>{
 if(dialog.open||e.ctrlKey||Math.abs(e.deltaY)<4)return;
 let now=performance.now(),gap=now-lastWheel;lastWheel=now;
 if(now<block||gap<115&&Math.abs(e.deltaY)<38)return;
 const prev=page;move(Math.sign(e.deltaY));if(page!==prev)block=now+780;
},{passive:true});
addEventListener('touchstart',e=>{
 if(dialog.open||e.touches.length!==1)return;
 dx=e.touches[0].clientX;dy=e.touches[0].clientY;swipe=true;
 const s=pages[page];if(s.scrollHeight>s.clientHeight+4&&s.scrollTop>3&&s.scrollTop+s.clientHeight<s.scrollHeight-3)swipe=false;
},{passive:true});
addEventListener('touchend',e=>{
 if(!swipe||dialog.open)return;swipe=false;
 const x=dx-e.changedTouches[0].clientX,y=dy-e.changedTouches[0].clientY;
 if(Math.abs(y)>46&&Math.abs(y)>Math.abs(x))move(Math.sign(y));
 else if(Math.abs(x)>75&&!e.target.closest('#object')&&Math.abs(x)>Math.abs(y))go(page+Math.sign(x))
},{passive:true});
addEventListener('keydown',e=>{
 if(dialog.open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Home')go(0);if(e.key==='End')go(3);
 if(['ArrowDown','PageDown','ArrowRight'].includes(e.key))move(1);
 if(['ArrowUp','PageUp','ArrowLeft'].includes(e.key))move(-1);
});
$('#pause').onclick=()=>{let paused=document.body.classList.toggle('paused');$('#pause').setAttribute('aria-pressed',paused);$('#pause').ariaLabel=paused?'Продолжить движение':'Приостановить движение'};
const ideas=['Идея Reels · Ответы менеджера','Идея моушн-ролика · Сравнение сроков','Идея карусели · Шаги оформления'];
function tab(i){
 all('[data-tab]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
 all('.post').forEach((el,j)=>{el.classList.remove('left','front','right');el.classList.add(['front','right','left'][(j-i+3)%3]);el.setAttribute('aria-hidden',i!==j)});
 $('#idea').textContent=ideas[i]
}
all('[data-tab]').forEach((a,i)=>a.onclick=()=>tab(i));tab(0);
all('.post').forEach((a,i)=>a.onclick=()=>tab(i));
const fmt=n=>new Intl.NumberFormat('ru-RU').format(n);
all('[data-period]').forEach(a=>a.onclick=()=>{
 const n=+a.dataset.period;
 all('[data-period]').forEach(btn=>btn.setAttribute('aria-pressed',btn===a));
 $('#full').textContent=fmt(200000*n)+' сомов';
 $('#special').textContent=fmt(45000*n)+'–'+fmt(46000*n)+' сомов';
 $('#benefit').textContent=fmt(154000*n)+'–'+fmt(155000*n);
 $('#term').textContent=({1:'в месяц',3:'за квартал',12:'за год'})[n];
 if(!reduced.matches)$('#totals').animate([{opacity:.4,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],270)
});
all('[data-film]').forEach(a=>a.onclick=()=>{
 const url='./assets/film'+a.dataset.film+'.mp4';
 $('dialog strong').textContent=a.querySelector('b').textContent;
 $('dialog p').hidden=true;$('dialog a').href=url;
 vid.poster=a.querySelector('img').src;vid.src=url;dialog.showModal();vid.play().catch(()=>{});
});
vid.onerror=()=>{if(vid.hasAttribute('src'))$('dialog p').hidden=false};
$('dialog button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{vid.pause();vid.removeAttribute('src');vid.load()};
