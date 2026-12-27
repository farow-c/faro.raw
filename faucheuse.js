// La petite faucheuse, modélisée en 3D. window.makeReaper(THREE, matière) -> {root, update, lampPos}
window.makeReaper=(T,mat)=>{
const V=(x,y,z)=>new T.Vector3(x,y,z),h=(x,y=0)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const grid=(nu,nv,f)=>{const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...f(i/nu,j/nv));uv.push(i/nu,j/nv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=j*(nu+1)+i;ix.push(q,q+1,q+nu+1,q+1,q+nu+2,q+nu+1)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const n=g.attributes.normal.array;for(let j=0;j<=nv;j++){const a=j*(nu+1)*3,b=a+nu*3;for(let k=0;k<3;k++)n[a+k]=n[b+k]=(n[a+k]+n[b+k])/2}return g};
const prof=(P,t)=>{const x=t*(P.length-1),i=Math.min(P.length-2,Math.floor(x)),f=x-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
const TAU=Math.PI*2,root=new T.Group,body=new T.Group,M=(g,m,p=body)=>{const o=new T.Mesh(g,m);p.add(o);return o};root.add(body);
const cloth=mat({col:.115,rim:.85,cloth:1,tear:.12}),cape=mat({col:.16,rim:.9,cloth:.35,tear:.26}),hoodM=mat({col:.14,rim:1,hs:2.2}),boneM=mat({col:.92,rim:.3,hs:.3}),wood=mat({col:.20,rim:.5,hs:1}),steel=mat({col:.62,rim:.6,spec:2.2,hs:.45}),iron=mat({col:.10,rim:.5,spec:1}),black=new T.MeshBasicMaterial({color:0x000000});
// tissus drapés dans Blender
const drap=n=>{const c=TISSU[n],b=Uint8Array.from(atob(c.p),x=>x.charCodeAt(0)),q=new Int16Array(b.buffer);return grid(c.nu,c.nv,(u,v)=>{const i=Math.round(u*c.nu)%c.nu,j=Math.round(v*c.nv),o=(j*c.nu+i)*3;const e=c.e||1000;return[q[o]/e,q[o+1]/e,q[o+2]/e]})};
M(drap('robe'),cloth);M(drap('cape'),cape);
const head=new T.Group;head.position.set(0,.655,.012);body.add(head);M(drap('capuche'),hoodM,head);
{const v=M(new T.SphereGeometry(.152,28,20),black,head);v.position.set(0,.02,-.03);v.scale.set(1,1.05,1)}
const eyeM=new T.MeshBasicMaterial({color:0xfff2dc}),eyes=[-1,1].map(k=>{const e=M(new T.SphereGeometry(.0165,14,10),eyeM,head);e.position.set(k*.053,.004,.118);e.scale.set(1,1.35,.5);return e});
// mains et pieds d'os
const hand=()=>{const g=new T.Group;const p=M(new T.SphereGeometry(.026,14,10),boneM,g);p.scale.set(1,1.1,.75);for(let i=0;i<4;i++){const f=M(new T.CapsuleGeometry(.0068,.030,3,8),boneM,g);f.position.set((i-1.5)*.0135,-.032-(i==1||i==2?.005:0),.006);f.rotation.x=.5}return g};
const hR=hand(),hL=hand();body.add(hR,hL);
const feet=[-1,1].map(k=>{const g=new T.Group;root.add(g);const a=M(new T.SphereGeometry(.034,14,10),boneM,g);a.scale.set(.95,.62,1.5);a.position.set(0,.02,.012);for(let i=0;i<3;i++){const t=M(new T.SphereGeometry(.0125,10,8),boneM,g);t.position.set((i-1)*.02,.014,.064);t.scale.set(1,.85,1.5)}g.userData.k=k;return g});
const slG=grid(30,10,(u,v)=>{const a=u*TAU,[r]=prof([[.050,0],[.054,0],[.062,0],[.084,0]],v),R=r*(1+v*.09*Math.sin(5*a));return[R*Math.sin(a),v-(v>.9?(v-.9)*Math.sin(a*4)*.35:0),R*Math.cos(a)]}),slM=mat({col:.125,rim:.9,hs:1}),sL=M(slG,slM),sR=M(slG,slM);
const UPv=V(0,1,0),q=new T.Quaternion,aim=(m,a,b)=>{const d=b.clone().sub(a),L=d.length();m.position.copy(a);m.quaternion.copy(q.setFromUnitVectors(UPv,d.divideScalar(L)));m.scale.set(1,L,1)};
// la faux, trop grande pour elle
const scy=new T.Group;body.add(scy);
const cv=new T.CatmullRomCurve3([V(.012,-.02,0),V(0,.25,.006),V(.010,.55,-.004),V(-.004,.85,.004),V(.012,1.13,0)]);M(new T.TubeGeometry(cv,40,.0125,9),wood,scy);
{const s=new T.Shape;s.moveTo(-.035,-.018);s.lineTo(.03,-.028);s.bezierCurveTo(.20,.012,.36,-.03,.50,-.20);s.bezierCurveTo(.40,.045,.20,.115,-.02,.062);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.007,bevelEnabled:true,bevelThickness:.006,bevelSize:.007,bevelSegments:2,curveSegments:26});g.translate(0,0,-.0035);const b=M(g,steel,scy);b.position.set(.006,1.09,0);
 for(let i=0;i<5;i++){const t=M(new T.TorusGeometry(.0165,.0042,6,14),iron,scy);t.position.set(.010,1.03+i*.013,0);t.rotation.x=Math.PI/2+.12*Math.sin(i*3)}}
const lan=new T.Group;lan.position.set(.335,1.095,0);scy.add(lan);
for(let i=0;i<4;i++){const t=M(new T.TorusGeometry(.0078,.0021,5,10),iron,lan);t.position.y=-.012-i*.0125;t.rotation.y=i%2*Math.PI/2}
const lb=new T.Group;lb.position.y=-.066;lan.add(lb);{const c=M(new T.ConeGeometry(.045,.034,6),iron,lb);c.position.y=-.012;const d=M(new T.CylinderGeometry(.041,.045,.013,6),iron,lb);d.position.y=-.112;for(let i=0;i<6;i++){const a=i/6*TAU,p=M(new T.CylinderGeometry(.0028,.0028,.082,5),iron,lb);p.position.set(Math.sin(a)*.037,-.069,Math.cos(a)*.037)}}
const flame=M(new T.SphereGeometry(.0165,12,12),new T.MeshBasicMaterial({color:0xfff6df}),lb);flame.scale.y=1.7;flame.position.y=-.072;
const glass=M(new T.CylinderGeometry(.033,.033,.078,6,1,true),new T.MeshBasicMaterial({color:0xffe7bd,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false}),lb);glass.position.y=-.068;
// --- animation
let ph=0,sp=0,yaw=Math.PI,low=0,pend=[0,0],pv=[0,0],vx=0,vz=0,lv=0,look=0,lk=0,lt=0,foc=0,tw=0,tn=0,hi=0,rw={coeur:0,peur:0,cache:0,salut:0,penche:0},rt=0,sway=new T.Vector2,wv=new T.Vector2;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lampW=new T.Vector3,bodyW=new T.Vector3,headW=new T.Vector3;
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
/* o : t, dt, v (vitesse), yaw (cap monde voulu), focus 0..1, low 0..1 (assise / à genoux), li */
return{root,lampW,bodyW,headW,get phase(){return ph},get speed(){return sp},face(y){yaw=y},update(o){const{t,dt}=o,E=k=>1-Math.exp(-dt*k);
 sp+=(Math.min(1.25,o.v/1.9)-sp)*E(7);const dy=wrap(o.yaw-yaw);yaw+=dy*E(6.5);root.rotation.y=yaw+tw;ph+=dt*sp*9.2;low+=(o.low-low)*E(2.1);foc+=(o.focus-foc)*E(3.2);
 tn+=((o.turn||0)-tn)*E(2.6);hi+=((o.hello||0)-hi)*E(7);rt=o.re?rt+dt:0;for(const k in rw)rw[k]+=((o.re===k?1:0)-rw[k])*E(3);
 const W4=(a,b,c,d)=>ss(a,b,rt)*(1-ss(c,d,rt)),g1=W4(.4,1.2,3.8,4.7),g2=W4(.5,1.1,5.0,6.0);
 const bow=rw.salut*ss(.5,1.2,rt)*(1-ss(2.6,3.5,rt)),pk=rt%6.5,peur=rw.peur*(ss(.6,1,pk)*(1-ss(1.9,2.3,pk))-ss(3.1,3.5,pk)*(1-ss(4.4,4.8,pk)));tw=rw.coeur*g1*2.45+rw.cache*g2*2.7+peur*1.05+rw.salut*W4(.2,.7,3.4,4.2)*.75;
 const s=Math.sin(ph),c=Math.cos(ph),br=Math.sin(t*1.45),w=Math.min(1,sp);
 body.position.y=Math.abs(c)*.020*w+br*.0035-low*.17-rw.cache*.035-rw.peur*.02;body.rotation.set(.10*w+low*.10+bow*.52+rw.cache*.10,s*.05*w,s*.062*w-dy*.05);
 // le tissu suit avec du retard
 wv.x+=((-w*.10-low*.0)-sway.x)*dt*60-wv.x*dt*9;wv.y+=((dy*.05-s*.018*w)-sway.y)*dt*60-wv.y*dt*9;sway.x+=wv.x*dt;sway.y+=wv.y*dt;
 for(const m of[cloth,cape]){m.uniforms.sway.value.set(sway.y,sway.x);m.uniforms.step.value.set(ph,w);m.uniforms.low.value=low}
 // elle regarde autour d'elle quand elle s'arrête
 lt-=dt;if(lt<0){lt=1.6+h(t)*2.8;lk=w<.2&&foc<.4&&low<.6?(h(t,3)-.5)*1.5:0}if(w>.3||foc>.4||Math.abs(o.turn||0)>.1||hi>.01)lk=0;look+=(lk-look)*E(2.6);
 head.rotation.set(-.30*foc*(1-low)*(1-rw.cache)*(1-bow)*(1-Math.abs(peur))+low*.34+w*.05+br*.012+rw.cache*.34+bow*.25-Math.abs(tn)*.16,look+dy*.22+tn+peur*1.25,-s*.05*w+look*.08+rw.penche*.24*ss(.3,1.1,rt)+hi*(.15+Math.sin(t*7.2)*.03));head.position.y=.655+br*.003-low*.012;
 const bl=(t%4.3)<.13||(t%7.1)<.11?.12:1;for(const e of eyes)e.scale.y=1.35*bl*(1-hi*.35)*(1-rw.cache*.55);eyeM.color.setRGB(1,.94,.84).multiplyScalar(.35+.65*Math.min(1,o.li));
 for(const f of feet){const k=f.userData.k,a=ph+(k>0?0:Math.PI);f.position.set(k*.075,Math.max(0,Math.sin(a))*.050*w,Math.cos(a)*.085*w+.045+low*.09);f.rotation.x=-Math.max(0,Math.sin(a))*.35*w}
 // faux portée comme un bâton, penchée vers l'extérieur face à une oeuvre
 const tilt=-.10-foc*.20-low*.05+s*.022*w;scy.position.set(.215+foc*.03,.0+low*.165-(Math.abs(c)*.012)*w,.10+c*.018*w);scy.rotation.set(.03+w*.05,-.62+foc*.45,tilt,'ZXY');
 const gr=V(0,.42+foc*.03,.004).applyEuler(scy.rotation).add(scy.position);hR.position.copy(gr);hR.rotation.set(-1.2,.2,-.5);
 const lh=V(-.205-foc*.0,.335+s*.012*w+foc*.10-low*.02,.045-c*.062*w+foc*.12+low*.10);const wv_=Math.sin(t*7.2);hL.scale.setScalar(1+hi*.55);lh.lerp(V(-.015,.455,.225),rw.coeur*Math.max(g1,.0));lh.lerp(V(-.045,.43,.215),Math.min(1,rw.salut));lh.lerp(V(-.055,.615,.185),rw.cache);lh.lerp(V(-.305+wv_*.055,.790,.09),hi);hL.position.copy(lh);{const g=Math.max(rw.coeur*g1,rw.salut);hL.rotation.set((-.3-foc*1.1-c*.3*w)*(1-hi)*(1-g)+hi*3.05-g*.2-rw.cache*1.2,0,.25*(1-g)+g*1.35+hi*(-.15+wv_*.55))}
 const inR=gr.clone().lerp(V(.13,.50,.02),.14),inL=lh.clone().lerp(V(-.13,.50,.02),.14);aim(sR,V(.115,.515,.012),inR);aim(sL,V(-.115,.515,.012),inL);
 // lanterne : vrai pendule
 const acc=(o.v-lv)/Math.max(dt,.004);lv+=(o.v-lv)*E(10);const f0=[-Math.max(-6,Math.min(6,acc))*.10+c*.10*w,dy*1.1+s*.13*w];for(let i=0;i<2;i++){pv[i]+=(-pend[i]*38-pv[i]*1.9+f0[i]*14)*dt;pend[i]=Math.max(-.7,Math.min(.7,pend[i]+pv[i]*dt))}
 lan.rotation.set(0,0,0);lan.rotation.order='ZXY';lan.rotation.z=-tilt+pend[1]*.8;lan.rotation.x=pend[0]*.8;
 const fl=.9+.10*Math.sin(t*23)+.06*Math.sin(t*41);flame.scale.set(.95,1.7*fl,.95).multiplyScalar(Math.max(.001,Math.min(1,o.li)));glass.material.opacity=.34*Math.min(1,o.li);
 root.updateMatrixWorld(true);flame.getWorldPosition(lampW);bodyW.set(0,.27,-.02);body.localToWorld(bodyW);head.getWorldPosition(headW)}}
};
