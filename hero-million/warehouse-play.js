let deskScene=null;
function warehouseHud(deltas={}){
  const stats=[['Касса',fmt(S.money),'money'],['Репутация',S.rep,'rep'],['Команда',S.team,'team'],['Силы',S.energy+'/10','energy']];
  return '<figure class="inside" data-desk></figure><details class="ledger"><summary>Ресурсы <span>'+fmt(S.money)+' · '+S.energy+'/10 сил</span></summary><div class="resources">'+stats.map(([k,v,id])=>'<div><small>'+k+'</small><b>'+v+'</b>'+(deltas[id]?'<em>'+(deltas[id]>0?'+':'')+deltas[id]+'</em>':'')+'</div>').join('')+'</div></details>';
}
function makeDesk(person){
  const figure=document.createElement('figure');figure.className='inside desk-live';
  const g=person.gender, asset='./media/desk-'+g;
  figure.innerHTML='<video aria-hidden="true" muted loop playsinline preload="none"></video><canvas width="768" height="512" aria-hidden="true"></canvas><figcaption><span>Зимний склад</span><strong></strong></figcaption>';
  figure.querySelector('strong').textContent=person.name;
  const v=figure.querySelector('video'), canvas=figure.querySelector('canvas'), ctx=canvas.getContext('2d');
  v.poster=asset+'.webp';v.muted=true;v.dataset.room='room'+g;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let look=null,handle=null,closed=false,movieURL=null,loading=false;
  const download=new AbortController();
  const smooth=(a,b,t)=>{const f=Math.min(1,Math.max(0,(t-a)/(b-a)));return f*f*(3-2*f);};
  function draw(){
    ctx.clearRect(0,0,768,512);
    if(!look)return;
    const t=v.currentTime%26,q=t*Math.PI*2/26, pa=smooth(6.5,7.65,t)*(1-smooth(19.9,21.15,t)),lift=smooth(12.8,13.95,t)*(1-smooth(17.85,18.95,t));
    const maps=PoseMaps[g],weights=[pa-lift,lift];
    const m=[1,0,0,0,1,0].map((val,i)=>val*(1-pa)+maps[0][i]*weights[0]+maps[1][i]*weights[1]);
    const det=m[0]*m[4]-m[1]*m[3];
    ctx.save();ctx.translate(360,8-1.25*Math.sin(q*3)-.30*Math.sin(q*5));
    ctx.transform(m[4]/det,-m[3]/det,-m[1]/det,m[0]/det,256*(m[1]*m[5]-m[4]*m[2])/det,256*(m[3]*m[2]-m[0]*m[5])/det);
    ctx.drawImage(look,0,0,256,256);ctx.restore();
    // Keep the foreground fingers in front of hair and jaw during both contact poses.
    if(pa>.1 && v.readyState>=2){
      const cheek=g==='m'?[[324,153],[329,133],[342,120],[351,123],[349,138],[355,142],[349,161],[334,177]]:[[333,154],[338,136],[350,125],[359,128],[355,144],[360,150],[351,173],[340,180]];
      const ear=g==='m'?[[302,105],[308,90],[320,78],[328,76],[331,84],[325,94],[323,105],[312,117]]:[[304,119],[313,102],[322,95],[330,92],[334,103],[326,111],[320,122],[310,130]];
      const p=cheek.map(([x,y],i)=>[(x*(1-lift)+ear[i][0]*lift)*1.28,(y*(1-lift)+ear[i][1]*lift)*1.28]);
      ctx.save();ctx.globalAlpha=smooth(.35,.97,pa);ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.drawImage(v,0,0,768,512);ctx.restore();
    }
  }
  function frame(){handle=null;if(closed)return;draw();if(!v.paused&&!v.ended)handle=v.requestVideoFrameCallback?v.requestVideoFrameCallback(frame):requestAnimationFrame(frame);}
  function start(){if(handle===null && !closed)frame();}
  async function sync(){
    if(closed)return;
    if(document.hidden||motion.matches||navigator.connection?.saveData){v.pause();draw();return;}
    if(!v.getAttribute('src')){
      if(loading)return;
      loading=true;
      try{
        // Static hosting returns the complete MP4 to range requests. A local blob
        // gives mobile decoders a seekable source at the loop seam.
        const reply=await fetch(asset+'.mp4',{signal:download.signal});
        if(!reply.ok)throw Error('Movie unavailable');
        const blob=await reply.blob();
        if(closed)return;
        movieURL=URL.createObjectURL(blob);v.src=movieURL;
      }catch{if(closed)return;v.src=asset+'.mp4';}
      finally{loading=false;}
      if(document.hidden||motion.matches||navigator.connection?.saveData)return;
    }
    v.play().catch(()=>draw());
  }
  const appearance=Looks.clean(person.appearance,g);
  if(Object.values(appearance).some(Boolean))Looks.paint(g,appearance).then(p=>{if(!closed){look=p.overlay;draw();}}).catch(()=>{});
  v.addEventListener('playing',start);v.addEventListener('seeked',draw);motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  sync();
  return {figure,close(){closed=true;download.abort();v.pause();motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);if(handle!==null){if(v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(handle);else cancelAnimationFrame(handle);}v.removeAttribute('src');v.load();if(movieURL)URL.revokeObjectURL(movieURL);}};
}
function refreshRoom(){
  const placeholder=app.querySelector('[data-desk]');
  if(placeholder){
    if(!deskScene)deskScene=makeDesk(Depot.hero());
    placeholder.replaceWith(deskScene.figure);
  }else if(deskScene && !deskScene.figure.isConnected){deskScene.close();deskScene=null;}
  const stats=app.querySelector(':scope > .hud');
  if(stats){const details=document.createElement('details');details.className='ledger';details.innerHTML='<summary>Ресурсы и состояние</summary>';stats.before(details);details.append(stats);const scene=app.querySelector(':scope > .scene');if(scene)details.append(scene);}
  const question=app.querySelector('#opts')?.closest('.card');
  if(question && !question.classList.contains('decision'))question.classList.add('decision');
  const letter=app.querySelector(':scope > .letter');
  const choice=letter?.querySelector(':scope > .you');
  if(choice && !letter.querySelector('.letter-details')){
    const details=document.createElement('details');details.className='brief letter-details';
    details.innerHTML='<summary>Истории и советы наставника</summary>';
    while(choice.nextElementSibling)details.append(choice.nextElementSibling);
    choice.after(details);
  }
}
function restoreDepot(s){
  const saved={...s,g:Depot.hero().gender};
  if(saved._auto) {
    Object.assign(S,saved);S.t0=Date.now()-(saved.elapsed||0); S.ended=false;
    setTheme();renderCrisis();
  } else resumeGame(saved);
}
function beginWorld(world,mode){
  clearSave();
  resetState();S.world=world;S.g=Depot.hero().gender;S.mode=mode;S.ended=false;
  W().start(mode);S.t0=Date.now();S.hist=[{money:S.money,arr:S.arr}];setTheme();
  const begin=()=>world==='dorm'?renderCrisis():chapterIntro(null);
  if(world==='sf' && mode==='acc')ycInterview(begin);else begin();
}
function playWarehouse(){
  const person=Depot.hero();
  if(!person){location.replace('./');return;}
  navInit();setTheme();dailyBonus();
  const route=location.hash.slice(1);
  if(route==='daily'){dailyScreen();return;}
  const save=Depot.saved();
  if(save)Depot.remember(save,save.elapsed||0);
  if(route==='resume' && save){restoreDepot(save);return;}
  const [world,level]=route.split('/');
  const n=Number(level||1)-1;
  if(!Depot.available(world,n)){location.replace('./');return;}
  const step=Depot.checkpoint(world,n);
  if(step){restoreDepot(step);return;}
  if(world==='dorm'){beginWorld(world,'zero');return;}
  const data=WORLDS[world];
  app.innerHTML='<div class="card"><div class="tag">Условия старта</div><h1>'+data.name+'</h1><p>'+data.blurb+'</p>'+data.modes.map(m=>'<button class="btn" data-mode="'+m.id+'"><b>'+m.label+'</b><br>'+m.sub+'</button>').join('')+'</div>';
  app.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>beginWorld(world,b.dataset.mode));
}
if(Depot.hero())new MutationObserver(refreshRoom).observe(app,{childList:true});
window.addEventListener('hashchange',()=>location.reload());
playWarehouse();
