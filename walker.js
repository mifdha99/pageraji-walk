import * as T from './assets/three.js';
import {height,clamp,lerp} from './geo.js';
import {canvasMap,sin,cos,pi} from './kit.js';

export function walker(scene){
 const clothes=new Map(),library=new Map();
 function joint(parent,x=0,y=0,z=0) {
  const obj=new T.Group();obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const actor=joint(scene),hips=joint(actor,0,.897,0),chest=joint(hips,0,.063,0);
 function mesh(g,b,c,x,y,z){
  if(!clothes.has(c))clothes.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}));
  const m=new T.Mesh(g,clothes.get(c));m.position.set(x,y,z);b.add(m);return m
 }
 function box(b,c,x,y,z,w,h,d,r=.02) {
  const k=[w,h,d,r].join();
  if(!library.has(k))library.set(k,new T.RoundedBoxGeometry(w,h,d,2,r));
  return mesh(library.get(k),b,c,x,y,z)
 }
 const sphere=new T.SphereGeometry(1,15,11);
 function oval(b,c,x,y,z,w,h,d){const m=mesh(sphere,b,c,x,y,z);m.scale.set(w,h,d);return m}
 function cone(b,c,x,y,z,r1,r2,h){
  return mesh(new T.CylinderGeometry(r1,r2,h,14),b,c,x,y,z)
 }
 const skin='#b66c46',black='#161c26',denim='#243751',blue='#374e68',sole='#ece3d0',hair='#271f21';
 const saffron='#ffab1b',amber='#e98812',pack='#12535c',canvas='#207077',leather='#ae582f';
 oval(hips,denim,0,.018,0,.188,.114,.137);
 // Jacket, seams, hood and collar.
 cone(chest,saffron,0,.233,0,.235,.19,.454).scale.z=.684;
 oval(chest,saffron,0,.43,0,.244,.103,.146);
 cone(chest,amber,0,.024,0,.192,.195,.048).scale.z=.72;
 box(chest,black,0,.237,-.146,.013,.461,.014);
 box(chest,sole,0,.424,-.163,.023,.049,.014);
 oval(chest,amber,0,.485,.111,.235,.088,.151);
 oval(chest,saffron,0,.511,.113,.229,.076,.144);
 cone(chest,skin,0,.544,0,.076,.088,.146);
 const head=joint(chest,0,.546,0);
 oval(head,skin,0,.149,-.016,.144,.173,.149);
 box(head,skin,0,.099,-.078,.209,.163,.156,.069);
 oval(head,skin,0,.115,-.16,.026,.024,.027);
 oval(head,hair,0,.204,.019,.155,.149,.149);
 for(let i=0;i<11;i++){
  const a=(i/10-.5)*pi*1.06;
  oval(head,hair,sin(a)*.118,.106+.013*cos(5*i),cos(a)*.115+.021,.041,.062,.036);
 }
 for(const s of [-1,1]){
  oval(head,skin,.139*s,.122,-.014,.027,.042,.024);
  oval(head,black,.062*s,.151,-.153,.012,.016,.011);
  box(head,hair,.061*s,.181,-.144,.047,.009,.014).rotation.z=.1*s;
  box(head,hair,.14*s,.174,-.055,.018,.087,.032)
 }
 box(head,'#744135',0,.069,-.161,.054,.006,.008);
 // Soft baseball cap with curved brim and adjustable band.
 oval(head,'#163e46',0,.265,.002,.169,.111,.172);
 oval(head,pack,0,.247,-.144,.178,.021,.129).rotation.x=-.14;
 cone(head,'#20545a',0,.241,.004,.168,.17,.054);
 box(head,leather,0,.226,.174,.089,.024,.013);
 oval(head,canvas,0,.373,.001,.017,.01,.017);
 const bag=joint(chest,0,.251,.158);
 box(bag,'#172e38',0,0,.022,.37,.427,.163,.074);
 box(bag,pack,0,.006,.049,.35,.436,.181,.069);
 box(bag,canvas,0,.136,.079,.365,.156,.176,.055);
 box(bag,'#16343b',0,.062,.171,.292,.011,.014);
 box(bag,leather,0,.15,.171,.082,.059,.009,.008);
 box(bag,'#f8d693',0,.149,.178,.042,.011,.006);
 box(bag,canvas,0,-.081,.142,.293,.185,.084,.031);
 box(bag,'#0b404a',0,-.019,.185,.217,.009,.011);
 box(bag,'#e6b462',.092,-.038,.191,.012,.039,.01);
 box(bag,leather,0,-.178,.048,.36,.085,.187,.029);
 const limbs=[];
 for(const s of [-1,1]){
  box(chest,black,s*.157,.395,-.008,.075,.224,.3,.053).rotation.z=-s*.123;
  box(chest,saffron,s*.14,.362,-.018,.066,.201,.263,.04);
  box(bag,black,s*.112,.044,.18,.031,.076,.019);
  box(bag,'#bcb9a7',s*.112,.042,.193,.041,.032,.013);
  box(bag,pack,s*.183,-.068,.055,.065,.18,.134);
  if(s===1){cone(bag,'#669aa0',.181,.056,.069,.039,.039,.134);cone(bag,'#f3cc73',.181,.133,.069,.028,.028,.03)}
  const arm=joint(chest,s*.236,.406,0);
  arm.rotation.z=s*.135;oval(arm,saffron,0,-.03,0,.098,.108,.103);
  cone(arm,saffron,0,-.151,0,.095,.077,.259);
  oval(arm,saffron,0,-.267,0,.079,.083,.088);
  const elbow=joint(arm,0,-.277,0);
  cone(elbow,saffron,0,-.117,0,.079,.061,.22);
  cone(elbow,amber,0,-.218,0,.066,.059,.052);
  if(s===-1)cone(elbow,black,0,-.251,0,.061,.061,.039);
  oval(elbow,skin,0,-.309,-.009,.049,.088,.054);
  oval(elbow,skin,-.026*s,-.29,-.05,.025,.043,.024);
  const thigh=joint(hips,.105*s,-.008,0);thigh.rotation.z=s*.025;
  cone(thigh,denim,0,-.188,0,.106,.078,.375);
  oval(thigh,denim,0,-.008,0,.104,.117,.113);
  box(thigh,blue,s*.083,-.218,.007,.022,.162,.14,.009);
  box(thigh,denim,s*.094,-.163,.009,.021,.047,.15,.01);
  const shin=joint(thigh,0,-.39,0);
  oval(shin,denim,0,0,0,.079,.092,.091);
  cone(shin,denim,0,-.192,0,.08,.057,.372);
  cone(shin,blue,0,-.335,0,.066,.064,.061);
  const foot=joint(shin,0,-.377,0);
  box(foot,sole,0,-.08,-.054,.15,.064,.293,.028);
  box(foot,'#303b43',0,-.036,-.054,.146,.091,.289,.039);
  box(foot,'#404e55',0,-.004,-.019,.148,.108,.209,.036);
  box(foot,amber,0,-.018,.088,.067,.06,.015);
  for(let i=0;i<3;i++)box(foot,sole,0,.021-i*.01,-.077-i*.026,.094,.011,.013);
  limbs.push({s,arm,elbow,thigh,shin,foot})
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(1.26,.96),new T.MeshBasicMaterial({
  map:canvasMap(128,128,(c,w,h)=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#201321cf');g.addColorStop(.54,'#24182172');g.addColorStop(1,'#160e2100');c.fillStyle=g;c.fillRect(0,0,w,h)
  }),transparent:true,depthWrite:false}));
 shadow.rotation.x=-pi/2;actor.add(shadow);
 // Project a separate moving shadow. The scenery's shadow atlas is static.
 const silhouette=joint(actor);
 const shadeMat=new T.MeshBasicMaterial({color:0x2b2131,transparent:true,opacity:.245,depthWrite:false,side:T.DoubleSide});
 const shadeMesh=new T.Mesh(new T.PlaneGeometry(1.34,2.15),shadeMat);
 shadeMesh.material.map=canvasMap(256,384,(c,w,h)=>{
  c.fillStyle='#fff';const e=(x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*pi);c.fill()};
  e(128,62,24,24);e(128,142,50,73);
  for(const s of [-1,1]){e(128+48*s,141,13,65);e(128+22*s,261,18,89)}
 });
 silhouette.add(shadeMesh);shadeMesh.rotation.x=-pi/2;shadeMesh.position.z=-.685;
 let phase=0,active=0,running=0;
 return function animate(p,t,dt,speed,first){
  actor.visible=!first;if(first)return;
  actor.position.set(p.x,height(p.x,p.z)+.042,p.z);actor.rotation.y=-p.facing;
  shadow.position.y=.028;
  silhouette.rotation.y=p.facing+.976;
  silhouette.rotation.x=.024;silhouette.position.y=.022;
  active=lerp(active,clamp(speed/.95,0,1),1-Math.exp(-dt*17));
  running=lerp(running,clamp((speed-2)/2,0,1),1-Math.exp(-dt*9));
  phase+=dt*speed*(4.37-1.84*running);
  const swing=sin(phase)*active;
  hips.position.y=.897+.006*sin(t*2.8)+active*(.05+running*.053)*Math.abs(cos(phase));
  hips.rotation.y=.11*swing;hips.rotation.z=.025*swing;
  chest.rotation.y=-.24*swing+.042*sin(t*1.03)*(1-active);
  chest.rotation.x=-.039-active*(.048+running*.17);
  head.rotation.x=.06+.013*sin(t*1.9)+active*.052;
  head.rotation.y=.16*sin(.85*t)*(1-active)+.09*swing;
  bag.position.y=.25+.008*sin(2*phase)*active;
  for(const {s,arm,elbow,thigh,shin,foot} of limbs){
   const forward=s*swing,air=Math.max(0,s*cos(phase))*active;
   const bend=air*(.79+running*.91)+active*.104;
   thigh.rotation.x=forward*(.456+.228*running)+.34*bend;
   shin.rotation.x=-bend;foot.rotation.x=-.64*thigh.rotation.x+.51*bend;
   arm.rotation.x=-forward*(.505+.239*running)-.12-running*.32;
   elbow.rotation.x=.24+.24*active+running*.78;
  }
 };
}
