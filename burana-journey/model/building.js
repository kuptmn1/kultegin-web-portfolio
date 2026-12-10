import * as T from 'three';
import {mergeGeometries} from './utils/BufferGeometryUtils.js';
import {Font} from './FontLoader.js';
export function createBuilding(plan,fontData){
 const model=new T.Group();model.name='BURANA_MALL_UNIFIED_MODEL';model.userData={units:'metres',source:'Architectural PDF + facade/interior visual references',aboveGroundFloors:5,clearCeilingHeight:4.5,floorPitch:5.1,assumptions:'0.6m structural/services zone; facade elevations inferred; service wing and 611 subdivisions conceptual'};
 const font=new Font(fontData),levels=[],ceilings=[],facades=[],points={},stats={rooms:0,boutiques:0,escalators:0};
 const mat=(c,r=.6,m=0,extra={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:T.DoubleSide,...extra});
 const M={stone:mat('#d7cfc1',.65),floor:mat('#d2c9b8',.32),dark:mat('#253137',.45,.35),gold:mat('#b99855',.32,.75),wood:mat('#99774e',.66),white:mat('#f2efdf',.48),glass:mat('#7aabb9',.12,.3,{transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide}),green:mat('#536955'),leaf:mat('#657c4a'),red:mat('#ad4844'),blue:mat('#3e627e'),black:mat('#151c25'),light:mat('#fff1ca',.3,0,{emissive:'#fff0cc',emissiveIntensity:1.2}),road:mat('#535958',.95),yellow:mat('#e4b638'),pink:mat('#c71d74'),orange:mat('#db894a'),purple:mat('#695582')};
 const unit=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,7,5),cyl=new T.CylinderGeometry(1,1,1,8),batches=new Map();
 function group(name,parent=model){const g=new T.Group();g.name=name;parent.add(g);return g}
 function add(g,geo,material,pos=[0,0,0],scale=[1,1,1],rot=[0,0,0]){const q=new T.Quaternion().setFromEuler(new T.Euler(...rot));const mt=new T.Matrix4().compose(new T.Vector3(...pos),q,new T.Vector3(...scale));let bm=batches.get(g);if(!bm){bm=new Map();batches.set(g,bm)}if(!bm.has(material))bm.set(material,[]);bm.get(material).push(geo.clone().applyMatrix4(mt))}
 function box(g,x,y,z,w,h,d,m=M.stone,ry=0){add(g,unit,m,[x,y,z],[w,h,d],[0,ry,0])}
 function ball(g,x,y,z,r,m=M.leaf){add(g,sphere,m,[x,y,z],[r,r,r])}
 function rod(g,a,b,r,m=M.gold){const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);const geo=new T.CylinderGeometry(r,r,d.length(),5);geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));geo.translate(...p.add(q).multiplyScalar(.5).toArray());add(g,geo,m)}
 function poly(g,ps,y,h,m){if(ps.length<3)return;const sh=new T.Shape(ps.map(p=>new T.Vector2(p[0],-p[1])));const geo=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,steps:1,curveSegments:2});geo.rotateX(-Math.PI/2);geo.translate(0,y,0);add(g,geo,m)}
 function sign(g,text,x,y,z,size=.4,ry=0,color=M.white){const sh=font.generateShapes(text,size);if(!sh.length)return;const geo=new T.ShapeGeometry(sh,2);geo.computeBoundingBox();geo.translate(-(geo.boundingBox.max.x-geo.boundingBox.min.x)/2,0,0);add(g,geo,color,[x,y,z],[1,1,1],[0,ry,0])}
 function plant(g,x,y,z,r=.45){add(g,cyl,M.stone,[x,y+.35,z],[r,.7,r]);rod(g,[x,y+.65,z],[x,y+1.6,z],.055,M.wood);ball(g,x,y+1.5,z,r*1.4);ball(g,x+.3,y+1.8,z+.12,r*.9)}
 function chair(g,x,y,z,m=M.green,ry=0){box(g,x,y+.44,z,.5,.14,.52,m,ry);box(g,x,y+.85,z+.23,.5,.65,.1,m,ry);for(const a of [-.19,.19])for(const b of [-.19,.19])box(g,x+a,y+.2,z+b,.035,.4,.035,M.dark)}
 function table(g,x,y,z){box(g,x,y+.75,z,1.05,.08,.85,M.wood);box(g,x,y+.36,z,.13,.72,.13,M.dark)}
 function shelf(g,x,y,z,kind='goods'){box(g,x,y+.12,z,2,.22,.65,M.wood);for(let h=.55;h<2;h+=.55){box(g,x,y+h,z,2,.08,.65,M.wood);for(let k=0;k<6;k++)box(g,x-.8+k*.32,y+h+.2,z,.22,.32,.35,[M.red,M.blue,M.green,M.white][k%4])}box(g,x-.97,y+1.05,z,.07,2,.65,M.dark);box(g,x+.97,y+1.05,z,.07,2,.65,M.dark)}
 function point(f,name,x,z,lx,lz,ref){if(!points[f])points[f]=[];points[f].push({name,pos:[x,(f===0?-5.1:(f-1)*5.1)+1.65,z],look:[lx,(f===0?-5.1:(f-1)*5.1)+1.6,lz],ref})}
 const footprint=[[0,0],[94.3,0],[94.3,51.6],[36.8,51.6],[36.8,89.1],[0,89.1]];
 function slab(g,y,upper=false){const s=new T.Shape(footprint.map(p=>new T.Vector2(p[0],-p[1])));if(upper){const hole=new T.Path();hole.moveTo(17,-20);hole.lineTo(17,-31);hole.lineTo(33,-31);hole.lineTo(33,-20);hole.closePath();s.holes.push(hole);const es=new T.Path();es.moveTo(37.2,-18);es.lineTo(37.2,-31);es.lineTo(42.1,-31);es.lineTo(42.1,-18);es.closePath();s.holes.push(es)}const geo=new T.ExtrudeGeometry(s,{depth:.35,bevelEnabled:false,steps:1});geo.rotateX(-Math.PI/2);geo.translate(0,y-.35,0);add(g,geo,M.floor)}
 function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if(((a[1]>p[1])!==(b[1]>p[1]))&&(p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]))yes=!yes}return yes}
 // Geometry transcribed from filled vectors in each original plan sheet.
 for(const fd of plan.floors){const f=fd.level,y=(f-1)*5.1,g=group('LEVEL_'+f);g.userData={level:f,sourcePage:fd.sourcePage};levels[f]=g;slab(g,y,f>1);
  for(const wall of fd.walls){const edge=wall.some(p=>p[0]<.55||p[0]>93.7||p[1]<.55||p[1]>88.5||(p[1]>51&&Math.abs(p[0]-36.8)<.55));poly(g,wall,y,4.5,edge?M.glass:M.stone);}
  const ceil=group('CEILING_'+f,g);ceilings[f]=ceil;slab(ceil,y+4.85,true);
  // Continuous gallery lighting and material joints.
  for(let z=4;z<85;z+=4){box(g,22,y+4.42,z,5.5,.07,.12,M.light);box(g,22,y+.012,z,29,.012,.018,M.white)}
  for(let x=40;x<90;x+=4)box(g,x,y+4.42,17,2.6,.07,.12,M.light);
  for(let x=4;x<94;x+=8){for(let z=8;z<51;z+=8.6){box(g,x,y+2.25,z,.4,4.5,.4,M.stone);box(g,x+.22,y+2.4,z,.035,2.5,.16,M.gold)}}
  if(f>1){for(const [a,b] of [[[17,20],[33,20]],[[17,31],[33,31]],[[17,20],[17,31]],[[33,20],[33,31]]]){rod(g,[a[0],y+1.1,a[1]],[b[0],y+1.1,b[1]],.04,M.gold);const len=Math.hypot(b[0]-a[0],b[1]-a[1]);box(g,(a[0]+b[0])/2,y+.55,(a[1]+b[1])/2,len,1.1,.04,M.glass,Math.atan2(-(b[1]-a[1]),b[0]-a[0]))}}
  let retailNo=0;
  for(const r of fd.rooms){stats.rooms++;const [x,z,w,d]=r.bounds,cx=x+w/2,cz=z+d/2;
   if(r.type==='wc'||r.type==='service'){sign(g,r.type==='wc'?'WC':'СЕРВИС',cx,y+2.4,z+d+.05,.35,0,M.dark);continue}
   if(r.type==='market'&&f===1){for(let xx=x+1.4;xx<x+w-1;xx+=3.5)for(let zz=z+1.3;zz<z+d-1;zz+=3.3){if(xx>83||!inside([xx,zz],r.poly))continue;box(g,xx,y+.55,zz,2.2,1.1,1.1,M.wood);box(g,xx,y+1.1,zz,2.25,.06,1.15,M.dark);for(let a=0;a<5;a++)for(let b=0;b<3;b++)ball(g,xx-.8+a*.4,y+1.25,zz-.35+b*.32,.16,[M.green,M.orange,M.red][(a+b)%3])}continue}
   if(r.type==='cinema'){for(let zz=z+2;zz<z+d-1;zz+=1.25)for(let xx=x+1;xx<x+w-1;xx+=.8){if(inside([xx,zz],r.poly)){box(g,xx,y+.45,zz,.6,.22,.65,M.red);box(g,xx,y+.9,zz+.3,.6,.9,.13,M.red)}}box(g,cx,y+2.6,z+.4,w*.82,2.7,.1,M.dark);box(g,cx,y+2.6,z+.32,w*.76,2.3,.02,M.white);continue}
   if(r.type==='kids'){for(let xx=x+3;xx<x+w-2;xx+=6)for(let zz=z+3;zz<z+d-2;zz+=7){if(!inside([xx,zz],r.poly))continue;box(g,xx,y+.15,zz,4,.3,4,M.green);for(let a of [-1.4,1.4])for(let b of [-1.4,1.4])box(g,xx+a,y+1.5,zz+b,.18,3,.18,M.yellow);box(g,xx,y+2.8,zz,3,.2,3,M.orange);ball(g,xx,y+1,zz,.8,M.blue)}continue}
   if(r.type==='food'){for(let xx=x+2;xx<x+w-1;xx+=3.6)for(let zz=z+2;zz<z+d-1;zz+=3.8){if(!inside([xx,zz],r.poly))continue;table(g,xx,y,zz);chair(g,xx-.9,y,zz);chair(g,xx+.9,y,zz)}if(f===5&&w>20){box(g,8,y+1,3,12,2,2,M.wood);sign(g,'KFC   КОФЕ   BURGER',8,y+3.2,4.1,.55)}continue}
   if(r.type==='retail'){
    // The client's 611-unit request is a proposed subdivision of the source's 243 retail footprints.
    const n=f===3?(retailNo<125?3:2):1;retailNo++;
    for(let part=0;part<n;part++){
     const splitX=w>d*.7,sx=splitX?x+part*w/n:x,sz=splitX?z:z+part*d/n,sw=splitX?w/n:w,sd=splitX?d:d/n;const mx=sx+sw/2,mz=sz+sd/2;
     if(f===3){stats.boutiques++;if(part>0){box(g,splitX?sx:mx,y+1.6,splitX?mz:sz,splitX?.07:sw,3.2,splitX?sd:.07,M.wood)}box(g,mx,y+.5,mz,Math.min(1.1,sw*.55),1,Math.min(.65,sd*.4),M.wood);box(g,mx,y+1.05,mz,.65,.08,.4,M.white);continue}
     let brand=f===2?['ZARA','MANGO','GUCCI','LC WAIKIKI','DeFacto','KOTON'][retailNo%6]:f===4?['СВЕТ','ДЕКОР','ТЕКСТИЛЬ','МЕБЕЛЬ'][retailNo%4]:'МАГАЗИН';
     const facingZ=cz<18?1:cz<45?-1:0;
     if(facingZ){const front=facingZ>0?z+d:z;box(g,cx,y+3.8,front,w,.65,.2,M.dark);sign(g,brand,cx,y+3.55,front+facingZ*.13,Math.min(.65,w*.085),facingZ>0?0:Math.PI);for(let xx=x+.5;xx<x+w;xx+=2){box(g,xx,y+1.7,front,.055,3.4,.055,M.gold)}box(g,cx,y+1.65,front,w-2,3.3,.02,M.glass)}
     else{const front=cx<18?x+w:x,side=cx<18?1:-1;box(g,front,y+3.8,cz,.2,.65,d,M.dark);sign(g,brand,front+side*.13,y+3.55,cz,Math.min(.6,d*.07),side>0?Math.PI/2:-Math.PI/2);box(g,front,y+1.65,cz,.02,3.3,Math.max(1,d-2),M.glass)}
     if(f===4){for(let zz=z+2;zz<z+d-1;zz+=5)for(let xx=x+2;xx<x+w-1;xx+=5){if(!inside([xx,zz],r.poly))continue;if(retailNo%3===0){box(g,xx,y+.35,zz,2.4,.7,1,M.green);box(g,xx,y+.85,zz+.4,2.4,.6,.2,M.green);table(g,xx,y,zz-1.3)}else if(retailNo%3===1){rod(g,[xx,y,zz],[xx,y+2.3,zz],.045,M.dark);add(g,cyl,M.white,[xx,y+2.3,zz],[.5,.45,.5])}else shelf(g,xx,y,zz)}}
     else{for(let zz=z+2;zz<z+d-1;zz+=4)for(let xx=x+2;xx<x+w-1;xx+=5){if(!inside([xx,zz],r.poly))continue;rod(g,[xx-1,y+.1,zz],[xx-1,y+1.6,zz],.035,M.dark);rod(g,[xx+1,y+.1,zz],[xx+1,y+1.6,zz],.035,M.dark);rod(g,[xx-1,y+1.6,zz],[xx+1,y+1.6,zz],.035,M.gold);for(let k=0;k<6;k++)box(g,xx-.8+k*.3,y+1.05,zz,.12,.9,.5,[M.white,M.green,M.blue,M.red][k%4])}}
    }
   }
  }
  for(let z of [17,38,57,78])plant(g,26,y,z);for(let z of [14,38,58,78]){box(g,29,y+.36,z,3,.7,.8,M.wood);plant(g,31,y,z,.55)}for(let z=3;z<85;z+=2){box(g,22,y+4.38,z,8,.06,.06,M.dark)}if(f===1){box(g,10,y+1.05,29,3.5,1.1,1.1,M.wood);sign(g,'БУРАНА МОЛЛ',10,y+2.8,29.65,.45);sign(g,'OLD БАЗАР',59,y+3.2,20,.6);}
 }
 // User-requested service boutiques on the first-floor right-hand perimeter.
 const services=[['MEGACOM',M.green],['О!',M.pink],['Beeline',M.yellow],['Alma Bank',M.red],['MBANK',M.green],['Optima Bank',M.blue]];
 services.forEach(([name,col],i)=>{const z=9+i*6.7,g=levels[1];box(g,89,2.1,z,8,.12,.13,M.stone);box(g,89,2.25,z+6.4,9,4.5,.15,M.stone);box(g,84.7,3.55,z+3.2,.15,.8,6.2,col);sign(g,name,84.59,3.38,z+3.2,.48,-Math.PI/2);box(g,84.68,1.5,z+3.2,.03,3,4.5,M.glass);box(g,89,.52,z+2,2.6,1.04,.65,M.white);box(g,89,.8,z+4,1.8,.08,.8,M.wood);chair(g,88.6,0,z+5,col);box(g,89,1.05,z+2,.55,.4,.08,M.dark);point(1,name,80,z+3.2,89,z+3.2,i<4?5+i:9)});
 // Exactly two escalators per adjacent pair, one up and one down. No extra banks.
 const connections=[];
 for(let f=1;f<5;f++){const base=(f-1)*5.1,g=group('ESCALATOR_PAIR_'+f);g.userData={from:f,to:f+1,up:1,down:1};connections.push(g);for(let side=0;side<2;side++){const x=38.2+side*2.8,z=18.3,run=11.6;stats.escalators++;for(let i=0;i<40;i++){const t=i/39;box(g,x,base+t*5.1+.08,z+t*run,1.1,.16,.32,M.dark)}for(let signSide of [-1,1]){rod(g,[x+signSide*.7,base+.9,z],[x+signSide*.7,base+6,z+run],.055,M.dark);rod(g,[x+signSide*.7,base+.3,z],[x+signSide*.7,base+5.4,z+run],.11,M.gold)}sign(g,side?'↓':'↑',x,base+.4,z-.4,.65,Math.PI,M.gold)}}
 // Basement is a conceptual reconstruction using the same footprint and structural grid.
 const basement=group('LEVEL_0');levels[0]=basement;basement.userData={level:0,concept:true};slab(basement,-5.1);const bc=group('CEILING_0',basement);slab(bc,-.25);let cars=0;
 for(let x=5;x<91;x+=8)for(let z=5;z<84;z+=10){if(z>51&&x>33)continue;box(basement,x,-2.85,z,.5,4.5,.5,M.stone);if(cars++%3!==0){box(basement,x+2,-4.4,z,1.85,1.1,4.2,[M.white,M.dark,M.red][cars%3]);box(basement,x+2,-3.7,z-.2,1.55,.55,2.1,M.glass)}box(basement,x-1,-5.08,z,.08,.02,5,M.white)}
 sign(basement,'ПАРКИНГ  -1',22,-2,40,1,Math.PI,M.white);
 // Curtain wall consists of one persistent mesh set per level.
 const edges=footprint.map((a,i)=>[a,footprint[(i+1)%footprint.length]]);
 for(let f=1;f<=5;f++){const y=(f-1)*5.1,g=group('FACADE_'+f);facades[f]=g;g.userData={level:f};
  for(const [a,b] of edges){const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ry=Math.atan2(-dz,dx);box(g,(a[0]+b[0])/2,y+2.25,(a[1]+b[1])/2,len,4.5,.065,M.glass,ry);box(g,(a[0]+b[0])/2,y+4.8,(a[1]+b[1])/2,len,.55,.3,M.dark,ry);box(g,(a[0]+b[0])/2,y+.12,(a[1]+b[1])/2,len,.22,.4,M.gold,ry);for(let j=0;j<=len;j+=1.65){box(g,a[0]+dx*j/len,y+2.25,a[1]+dz*j/len,.075,4.5,.075,M.dark)}}
 }
 const roof=group('ROOF');slab(roof,25.5);for(const [x,z,w,d] of [[25,25.5,16,11],[65,17,20,5],[21,64,6,8]]){box(roof,x,25.72,z,w,.4,d,M.dark);box(roof,x,25.97,z,w-.3,.04,d-.3,M.glass);for(let t=-w/2;t<=w/2;t+=1.5)box(roof,x+t,26,z,.07,.08,d,M.gold)}
 const portals=group('PORTALS_AND_ORNAMENT');
 function portal(x,z,ry,height,width){const g=group('Entrance',portals);g.position.set(x,0,z);g.rotation.y=ry;const top=width*.25;for(const side of [-1,1]){rod(g,[side*width/2,0,0],[side*top,height,0],.25,M.gold);rod(g,[side*width/2,0,-1],[side*top,height,-1],.16,M.gold);for(let j=0;j<12;j++){const y=j*height/12,w=width/2-(width/2-top)*j/12;rod(g,[side*w,y,0],[side*(w-.9),y+height/12,-1],.065,M.gold);rod(g,[side*(w-.9),y,-1],[side*w,y+height/12,0],.065,M.gold)}}box(g,0,height*.63,-.4,width*.42,height*.55,.35,M.stone);['БУ','РА','НА'].forEach((t,i)=>sign(g,t,0,height*.81-i*height*.13,-.61,height*.1,Math.PI,M.dark));box(g,0,height*.4,-.61,width*.4,1.9,.1,M.gold);sign(g,'МОЛЛ',0,height*.38,-.68,.75,Math.PI,M.white);box(g,0,4.4,-2,width*.75,.15,4,M.glass);rod(g,[-width*.38,4.4,-4],[0,6,0],.1,M.gold);rod(g,[width*.38,4.4,-4],[0,6,0],.1,M.gold)}
 portal(0,0,Math.PI/4,27,13);portal(-.45,29,Math.PI/2,10,8);
 for(const [x,z,ry] of [[26,-.15,0],[72,-.15,0],[-.15,61,Math.PI/2]]){const og=group('Lattice',portals);og.position.set(x,0,z);og.rotation.y=ry;for(let u=-6;u<6;u+=1.3)for(let y=6;y<16;y+=1.3){rod(og,[u,y,0],[u+.65,y+.65,0],.035,M.gold);rod(og,[u+.65,y+.65,0],[u,y+1.3,0],.035,M.gold);rod(og,[u,y+1.3,0],[u-.65,y+.65,0],.035,M.gold);rod(og,[u-.65,y+.65,0],[u,y,0],.035,M.gold)}}
 const site=group('SITE_AND_PARKING');box(site,43,-.65,35,164,.5,150,M.road);box(site,45,-.28,39,118,.35,111,M.stone);
 for(let x=-18;x<110;x+=7){box(site,x,-.07,-12,.1,.025,5,M.white);if(x%3!==0){box(site,x+.9,.57,-14,1.9,1.1,4.1,M.dark);box(site,x+.9,1.22,-14,1.65,.6,2.1,M.glass)}}
 for(let z=4;z<88;z+=8){plant(site,-10,0,z,1.15);plant(site,103,0,z,1.15);rod(site,[-15,0,z],[-15,5.5,z],.085,M.dark);box(site,-15,5.5,z,1.3,.15,.35,M.light)}
 for(let x=4;x<90;x+=9)plant(site,x,0,-6,1.05);
 // Waypoints are eye-level views of the same geometry, with render references kept separately.
 points[1]=[
 {name:'Входной холл',pos:[12,1.65,24],look:[27,1.65,24],ref:4},
 {name:'OLD базар',pos:[51,1.65,19],look:[59,1.5,24],ref:0},
 {name:'Продуктовые ряды',pos:[64,1.65,35],look:[64,1.5,29],ref:1},
 {name:'Связь этажей',pos:[37,1.65,16],look:[40,3,22],ref:4},...points[1]];
 for(let f=2;f<=4;f++){
  point(f,'Атриум',25,17,25,27,4);point(f,f===2?'Zara':f===3?'Бутики и одежда':'Свет и декор',61,17,65,10,1);point(f,f===2?'Mango':f===3?'Аксессуары':'Текстиль',42,35,52,31,2);point(f,f===2?'Gucci':f===3?'Локальные марки':'Мебель',20,61,9,60,3);point(f,'Галерея и эскалаторы',38,17,40,25,0);
 }
 point(5,'Фудкорт',11,21,8,10,0);point(5,'Кафе у атриума',25,17,12,16,4);point(5,'Кинотеатр',67,22,71,10,2);point(5,'Кинозал',85,13,83,2,3);point(5,'Детский центр',21,68,12,73,1);
 point(0,'Парковочные ряды',23,32,23,18,1);point(0,'Лифтовой холл',25,18,38,16,2);point(0,'Выезд',9,65,9,82,0);
 // Merge static geometry per material per logical floor for mobile-friendly draw counts.
 let vertices=0;
 for(const [g,map] of batches){for(const [material,geos] of map){const merged=mergeGeometries(geos.map(geo=>geo.index?geo.toNonIndexed():geo),false);if(!merged)continue;const mesh=new T.Mesh(merged,material);mesh.name=g.name+'_'+material.color.getHexString();mesh.castShadow=!material.transparent;mesh.receiveShadow=true;g.add(mesh);vertices+=merged.attributes.position.count;geos.forEach(geo=>geo.dispose())}}
 model.updateMatrixWorld(true);model.userData.stats={...stats,triangles:vertices/3};
 return {model,levels,ceilings,facades,roof,portals,site,connections,points,stats:{...stats,triangles:vertices/3}};
}
