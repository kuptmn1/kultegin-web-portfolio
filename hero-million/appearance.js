const Looks=(()=>{
  const names={
    hair:['Причёска',['Волны','Короткий ёжик','Боковой пробор','Кудрявый кроп','Зачёс назад','Рваная чёлка','Шторки','Андеркат','Квифф','Мелкие кудри']],
    tint:['Цвет волос',['Натуральный','Чёрный','Холодный каштан','Каштановый','Ореховый','Медный','Рыжий','Русый','Пшеничный','Седой']],
    iris:['Цвет глаз',['Карие','Тёмно-карие','Ореховые','Янтарные','Оливковые','Зелёные','Серо-зелёные','Серые','Голубые','Синие']],
    eye:['Форма глаз',['Исходная','Миндалевидные','Округлые','Узкие','Широкие','Приподнятые','Опущенные','Вытянутые','Открытые','Компактные']],
    brow:['Брови',['Естественные','Прямые','Дугообразные','Густые','Тонкие','Высокие','Низкие','С изломом','Широкие','Мягкие']],
    face:['Форма лица',['Исходная','Овальная','Круглая','Прямоугольная','Удлинённая','Треугольная','Сердцевидная','Ромбовидная','Квадратная','Узкая']],
    lips:['Губы',['Естественные','Полные','Тонкие','Широкие','Узкие','С изгибом','Мягкие','Объём снизу','Объём сверху','Очёрченные']],
    nose:['Нос',['Исходный','Узкий','Широкий','Длинный','Короткий','Вздернутый','Прямой','Округлый','С тонким кончиком','С широкой переносицей']],
    beard:['Волосы на лице',['Без бороды','Лёгкая щетина','Густая щетина','Тонкие усы','Классические усы','Эспаньолка','По линии челюсти','Усы и эспаньолка','Короткая борода','Полная борода']]
  };
  const femaleHair=['Пучок','Каре','Пикси','Боковая коса','Низкий хвост','Волнистый боб','Короткие кудри','Прямая чёлка','Венок из кос','Высокий хвост'];
  const morph={
    eye:[[0,0,0],[.18,-.20,.12],[-.10,.48,0],[.05,-.42,0],[.32,.12,0],[.04,.05,.45],[.02,.05,-.42],[.30,-.25,.14],[0,.58,.05],[-.27,-.16,0]],
    brow:[[0,0,0],[0,-.15,-.2],[.12,-.1,.65],[.12,.6,.14],[-.06,-.48,.1],[0,.1,.78],[.1,.16,-.54],[.12,.2,.92],[.35,.38,-.12],[-.17,-.24,.32]],
    face:[[0,0,0],[-.11,.11,0],[.35,-.26,0],[.30,.08,.30],[-.18,.40,0],[.38,.08,-.26],[-.30,-.07,.35],[-.28,.14,.40],[.46,-.10,.18],[-.38,.05,0]],
    nose:[[0,0,0],[-.32,.06,0],[.46,0,0],[.03,.36,0],[.05,-.34,0],[-.10,-.21,.40],[-.05,.18,-.24],[.30,-.15,.25],[-.38,.16,.2],[.37,.1,-.27]],
    lips:[[0,0,0],[.05,.58,0],[.04,-.50,0],[.34,.08,0],[-.32,.10,0],[.16,.10,.53],[-.10,.25,.30],[.05,.35,-.48],[.05,.32,.55],[.12,-.20,-.35]]
  };
  const hairColors=['#302720','#221f21','#4a3935','#654430','#88613d','#a65b37','#b7582e','#917550','#c2a078','#a4a3a0'];
  const eyes=['#614331','#382a28','#88713d','#ad793a','#777847','#557c4f','#628879','#8c9899','#579bb3','#43779b'];
  const colors=a=>a.map(v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)));
  const hp=colors(hairColors),ip=colors(eyes);
  const cache=new Map(),tiles=new Map();
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
  function clean(a,g){return Object.fromEntries(Object.keys(names).map(k=>[k,(g==='f'&&k==='beard')?0:(Number.isInteger(a?.[k])?clamp(a[k],0,9):0)]));}
  const keys=g=>Object.keys(names).filter(k=>k!=='beard'||g==='m');
  const choices=(g,k)=>g==='f'&&k==='hair'?femaleHair:names[k][1];
  function asset(name){if(!cache.has(name))cache.set(name,new Promise((ok,fail)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{cache.delete(name);fail(Error(name));};i.src='./media/identity/'+name+'.webp';}));return cache.get(name);}
  const N=352;
  async function tile(key,idx){
    const id=key+idx;if(tiles.has(id))return tiles.get(id);
    const im=await asset(key);const c=document.createElement('canvas');c.width=c.height=N;
    const ctx=c.getContext('2d',{willReadFrequently:true});const w=im.width/5,h=im.height/2;
    ctx.drawImage(im,idx%5*w,Math.floor(idx/5)*h,w,h,0,0,N,N);
    const pixels=ctx.getImageData(0,0,N,N).data;tiles.set(id,pixels);
    if(tiles.size>36)tiles.delete(tiles.keys().next().value);
    return pixels;
  }
  const weight=(x,y,c,w,h)=>{const dx=(x-c[0])/w,dy=(y-c[1])/h;return Math.exp(-dx*dx-dy*dy);};
  async function paint(g,input){
    const a=clean(input,g), marks=FaceMarks[g];
    const [base,style,h0,mask,beard]=await Promise.all([tile(g,0),tile(g,a.hair),tile('mask'+g,0),tile('mask'+g,a.hair),g==='m'&&a.beard?tile('beard',a.beard):null]);
    const canvas=document.createElement('canvas'),overlay=document.createElement('canvas');
    canvas.width=canvas.height=overlay.width=overlay.height=N;
    const ctx=canvas.getContext('2d'), oc=overlay.getContext('2d');const data=ctx.createImageData(N,N),delta=oc.createImageData(N,N);
    const e=morph.eye[a.eye], b=morph.brow[a.brow], f=morph.face[a.face], n=morph.nose[a.nose], l=morph.lips[a.lips];
    const left=marks[468],right=marks[473],lip=marks[13],nose=marks[4],chin=marks[152],iris=ip[a.iris],hair=hp[a.tint];
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const x=(i+.5)/N,y=(j+.5)/N,z=(j*N+i)*4;
      let u=x,v=y;
      if(a.face){const wt=weight(x,y,[chin[0],chin[1]-.095],.181,.151);u-=(x-.54)*f[0]*wt;v-=.080*f[1]*wt;u-=(x-.53)*f[2]*weight(x,y,[.54,.59],.18,.095);}
      if(a.eye||a.brow)for(const [k,c] of [[0,left],[1,right]]){
        const dx=u-c[0],dy=v-c[1],w=k?.041:.056;
        if(a.eye){const wt=weight(u,v,c,w,.029);u-=dx*e[0]*wt;v-=((dy-dx*.20)*e[1]+dx*e[2])*wt;}
        if(a.brow){const bc=marks[k?334:105],wt=weight(u,v,bc,w*1.16,.033);u-=(u-bc[0])*b[0]*wt;v-=((v-bc[1])*b[1]-.018*b[2])*wt;}
      }
      if(a.nose){const wt=weight(u,v,nose,.066,.081);u-=(u-nose[0])*n[0]*wt;v-=(.045*n[1]+(v-nose[1])*n[2])*wt;}
      if(a.lips){const wt=weight(u,v,lip,.064,.038);u-=(u-lip[0])*l[0]*wt;v-=((v-lip[1]-(u-lip[0])*.23)*l[1]+.012*l[2])*wt;}
      const px=clamp(u*N-.5,0,N-1.001),py=clamp(v*N-.5,0,N-1.001),ix=Math.floor(px),iy=Math.floor(py),k=(iy*N+ix)*4;
      const dx=px-ix,dy=py-iy;
      const sample=(tex,c)=>(tex[k+c]*(1-dx)+tex[k+4+c]*dx)*(1-dy)+(tex[k+4*N+c]*(1-dx)+tex[k+4*N+4+c]*dx)*dy;
      const hm=mask[k]/255,hm0=h0[k]/255;
      const scalp=clamp((1.17-((u-.51)/.40)**2-((v-.29)/.34)**2)*4)*
        clamp((.485+(u-.51)*.23-v)/.062);
      const hairMix=a.hair?clamp(Math.max(hm*1.55,hm0*1.55,scalp)):0;
      let beardMix=0;
      if(beard){const lo=weight(u,v,[.516,.732],.123,.083),up=weight(u,v,[.568,.669],.060,.023),side=weight(u,v,[.415,.648],.072,.096);
        beardMix=clamp(Math.max(lo,up,side)*2.7-.48)*(1-clamp((v-.786)/.03))*clamp((mask[k+1]/255-.25)*2);}
      let irisMix=0;
      if(a.iris)for(const [idx,c] of [left,right].entries()){
        const xx=(u-c[0])/(idx?.010:.013),yy=(v-c[1]-(u-c[0])*.22)/(idx?.006:.008);
        const r=xx*xx+yy*yy;irisMix=Math.max(irisMix,clamp((1.35-r)*3)*(1-.55*Math.exp(-12*r)));
      }
      const lum=(style[k]*.26+style[k+1]*.57+style[k+2]*.17)/255;
      let diff=0;
      for(let c=0;c<3;c++){
        let val=sample(base,c)*(1-hairMix)+sample(style,c)*hairMix;
        if(a.tint){const tint=hair[c]*(.16+1.65*Math.sqrt(lum));val+=(tint-val)*hm*.78;}
        if(beardMix)val+=(sample(beard,c)-val)*beardMix;
        if(irisMix){
          const light=(base[k]*.25+base[k+1]*.60+base[k+2]*.15)/255;
          const lid=clamp((.48-light)*6);
          val+=(iris[c]*(.18+.95*light)-val)*irisMix*lid*.79;
        }
        data.data[z+c]=delta.data[z+c]=val;diff=Math.max(diff,Math.abs(data.data[z+c]-base[z+c]));
      }
      data.data[z+3]=255;
      // Preserve untouched paint and transparent edges when mounted in the moving scene.
      delta.data[z+3]=diff<2?0:Math.round(255*clamp(diff/7));
    }
    ctx.putImageData(data,0,0);oc.putImageData(delta,0,0);return {canvas,overlay};
  }
  return {names,keys,choices,clean,paint,hairColors,eyes};
})();
