import * as T from './assets/three.js';
const el=document.getElementById('object'), canvas=el.querySelector('canvas');
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:location.search.includes('capture')});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,70);
cam.position.z=15.6;
const rig=new T.Group(), key=new T.Group();
scene.add(rig);rig.add(key);
function texture(w,h,paint){
 const a=document.createElement('canvas');a.width=w;a.height=h;paint(a.getContext('2d'),w,h);
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map;
}
// Soft boxes in the reflection dome.
const env=texture(1536,768,(ctx,w,h)=>{
 ctx.fillStyle='#0a0c10';ctx.fillRect(0,0,w,h);
 for(const [x,y,b,d,tint] of [[0,165,255,153,'#f4f8ff'],[405,157,200,301,'white'],[675,0,700,202,'#eff5ff'],[745,249,29,400,'#fff'],[860,360,121,291,'#f5191d'],[1120,206,65,455,'#eef4ff'],[1235,170,108,255,'#f1f3fa'],[1340,630,320,121,'#ff2215'],[0,538,676,40,'#b7bcc5'],[78,110,28,610,'#fff']]){
 let g=ctx.createLinearGradient(x,y,x+b*.25,y+d);g.addColorStop(0,tint);g.addColorStop(.8,tint);g.addColorStop(1,'#16191d');ctx.fillStyle=g;ctx.fillRect(x,y,b,d)}
});
env.mapping=T.EquirectangularReflectionMapping;
const filter=new T.PMREMGenerator(renderer);scene.environment=filter.fromEquirectangular(env).texture;filter.dispose();env.dispose();
function light(color,power,x,y,z){let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);return l}
light(0xf4f7ff,2.3,-4,7,4);light(0xff1016,4,4,-2,-3);light(0xffffff,1.35,0,4,-6);
function mat(c,m=.4,r=.35,options={}){return new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...options})}
const bright=mat(0xe1e3e9,1,.178), gun=mat(0x656771,1,.24),black=mat(0x09090b,.15,.42),rubber=mat(0x111115,.24,.43),red=mat(0xd30612,.32,.31);
const grain=texture(512,512,(cx,w,h)=>{let d=cx.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){let v=115+Math.random()*140;d.data.set([v,v,v,255],i)}cx.putImageData(d,0,0)});
grain.colorSpace=T.NoColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(.38,.38);
const leather=mat(0x24242a,.19,.52,{bumpMap:grain,bumpScale:.017}),pad=mat(0x222328,.24,.41,{bumpMap:grain,bumpScale:.006});
function add(root,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);root.add(a);return a}
function path(w,h,r){
 let s=new T.Shape(),x=w/2,y=h/2;
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);
 return s
}
function shell(parent,m,w,h,r,z,bevel,depth,y=0,x=0,hole=null){
 let s=path(w-2*bevel,h-2*bevel,r-bevel);if(hole)s.holes.push(hole);
 return add(parent,new T.ExtrudeGeometry(s,{curveSegments:15,depth,bevelSegments:7,bevelSize:bevel,bevelThickness:bevel}),m,x,y,z-bevel-depth)
}
function dot(parent,m,r,x,y,z){return add(parent,new T.CylinderGeometry(r,r,.038,52),m,x,y,z).rotateX(Math.PI/2)}
function decal(parent,map,w,h,x,y,z){
 return add(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false}),x,y,z)
}
shell(key,bright,1.86,.99,.33,.094,.075,.25,-1.93,0,path(1.43,.61,.14));
shell(key,black,2.24,4.15,.73,.317,.245,.27);
shell(key,gun,2.281,4.191,.73,.056,.04,.05);
shell(key,bright,2.30,4.20,.74,.432,.145,.211);
shell(key,gun,2.114,4.013,.65,.462,.082,.054);
shell(key,black,2.035,3.964,.642,.479,.07,.063);
shell(key,leather,1.994,3.90,.609,.516,.082,.102);
shell(key,rubber,1.948,3.85,.6,-.296,.113,.05);
shell(key,red,.122,.751,.058,.03,.02,.042,.58,1.116).rotateY(1.57);
const led=new T.MeshBasicMaterial({color:0xff1724});
dot(key,black,.066,0,1.676,.52);dot(key,led,.036,0,1.676,.541);
const logo=await new T.TextureLoader().loadAsync('./assets/invescore.webp');
logo.colorSpace=T.SRGBColorSpace;logo.anisotropy=8;
decal(key,logo,1.32,.362,0,-1.387,.526);
shell(key,gun,1.621,2.435,.429,.537,.035,.014,.285);
shell(key,black,1.581,2.391,.395,.548,.025,.04,.285);
for(let k=0;k<3;k++){
 const y=1.056-k*.766;
 shell(key,pad,1.501,.736,k===1?.11:.24,.61,.054,.056,y);
 const icon=texture(256,232,cx=>{
 cx.lineWidth=12;cx.strokeStyle='#f7f8fb';cx.fillStyle='#f7f8fb';cx.lineJoin='round';cx.lineCap='round';
 if(k<2){cx.beginPath();cx.roundRect(63,100,130,97,16);cx.stroke();cx.beginPath();cx.moveTo(89,100);cx.lineTo(89,76);cx.arc(128,76,39,Math.PI,k?-.28:0);if(!k)cx.lineTo(167,100);cx.stroke();cx.beginPath();cx.arc(128,145,10,0,Math.PI*2);cx.fill();cx.fillRect(123,145,10,19)}
 else{cx.lineWidth=10;cx.stroke(new Path2D('M18 143L28 117L67 108L98 79L151 79L187 109L225 122L231 153H210M157 153H95M44 153H17V139M191 88L222 53M94 108H159'));for(const x of [70,183]){cx.beginPath();cx.arc(x,153,18,0,Math.PI*2);cx.stroke()}}
 });decal(key,icon,.51,.462,0,y,.614);
}
const loop=new T.Group();key.add(loop);loop.position.set(0,-2.725,.02);loop.rotation.y=.52;
for(let i=0;i<2;i++)add(loop,new T.TorusGeometry(.556,.046,14,90),bright,0,0,.071*i);
const strap=new T.Group();loop.add(strap);strap.rotation.order="ZXY";strap.rotation.z=1.93;strap.rotation.x=.16;
const weave=texture(1024,256,(cx,w,h)=>{
 cx.fillStyle='#c00913';cx.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=3){cx.fillStyle=i%2?'#55000035':'#ffffff11';cx.fillRect(i,0,2,h)}
 for(let i=0;i<h;i+=2){cx.fillStyle='#0002';cx.fillRect(0,i,w,1)}
 cx.setLineDash([11,6]);cx.lineWidth=3;cx.strokeStyle='#fa4d48';
 for(let y of [15,241]){cx.beginPath();cx.moveTo(0,y);cx.lineTo(1024,y);cx.stroke()}
 cx.fillStyle='#fff5ed';cx.font='bold 125px Arial';cx.textAlign='center';cx.fillText('K U L T E G I N',609,173,702)
});
const textile=mat(0xffffff,.01,.58,{map:weave,emissive:0xeecccc,emissiveMap:weave,emissiveIntensity:.53,side:T.DoubleSide});
const folded=mat(0x920007,.08,.59,{side:T.DoubleSide});
function ribbon(back){
 const a=new T.PlaneGeometry(3.84,.95,74,6),p=a.attributes.position;
 for(let i=0;i<p.count;i++){let u=p.getX(i)+1.92,v=p.getY(i),z=.12*Math.sin(u*1.9)+v*.21*Math.sin(u*1.4);
 p.setXYZ(i,v-.055*u*u,-u-.405,z+(back?-.16-.27*Math.sin(u*.8):.04)+.046*Math.cos(6*v))}
 a.computeVertexNormals();add(strap,a,back?folded:textile)
}
ribbon(true);ribbon(false);
shell(strap,gun,1.001,.178,.082,.18,.04,.215,-.493);
dot(strap,black,.153,-.049,-.895,.226);dot(strap,bright,.121,-.049,-.895,.244);dot(strap,gun,.078,-.049,-.895,.266);
let redraw=true;function resize(){redraw=true;
 let w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,1350/Math.max(w,h)));renderer.setSize(w,h,false);
 cam.aspect=w/h;cam.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(el);resize();
let drag=0,x0=0,turn=0,pointer=false,tilt=0,dx=0,dy=0,phase=0,last=0,first=true;
const still=matchMedia('(prefers-reduced-motion: reduce)');
el.onpointerdown=e=>{pointer=true;el.setPointerCapture(e.pointerId);x0=e.clientX;drag=turn};
el.onpointermove=e=>{if(pointer)turn=drag+(e.clientX-x0)*.012};
el.onlostpointercapture=()=>{pointer=false;turn=0};
window.addEventListener('pointermove',e=>{dx=e.clientX/innerWidth-.55;dy=e.clientY/innerHeight-.5});
function frame(time){
 requestAnimationFrame(frame);
 if(!first&&document.body.dataset.page!=='0'&&!document.body.classList.contains('switching'))return;
 let freeze=still.matches||document.body.classList.contains('paused');
 if(!first&&time-last<(pointer?15:31))return;
 if(!redraw&&freeze&&!first&&!pointer&&Math.abs(tilt)<.001)return;
 let dt=Math.min(.065,(time-last)/1000);last=time;
 if(!freeze)phase+=dt;
 tilt+=(turn-tilt)*.19;
 let u=phase;
 rig.position.set(-.19,.72+Math.sin(u*1.3)*.086,0);
 rig.rotation.order='ZXY';rig.rotation.set(.19+Math.sin(u*.75)*.074+(freeze?0:dy*.22),-.485+Math.sin(u*.84)*.145+tilt+(freeze?0:dx*.27),-.51+.047*Math.sin(.7*u));
 strap.rotation.z=1.81+Math.sin(u*1.25)*.046;
 led.color.setRGB(1,.009+Math.pow(Math.sin(u*1.4),12)*.42,.009);
 renderer.render(scene,cam);redraw=false;
 if(first){el.classList.add('live');first=false}
}
requestAnimationFrame(frame);



