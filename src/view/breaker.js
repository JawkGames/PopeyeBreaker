import {T} from "./core.js";
import {Hero} from "./hero.js";
import {HALF_X,HALF_Z,PADDLE_Z} from "../sim/levels.js";
import {BALLS,TRAILS,POWERS} from "../config.js";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";

const G={box:new T.BoxGeometry(1,1,1),round:new RoundedBoxGeometry(1,1,1,3,.065),ball:new T.SphereGeometry(1,24,18),cyl:new T.CylinderGeometry(1,1,1,20),cone:new T.ConeGeometry(1,1,14),ring:new T.TorusGeometry(1,.07,8,28),flag:new T.ConeGeometry(1,1,3),plane:new T.PlaneGeometry(1,1)};
const M=(color,roughness=.65,metalness=.05)=>new T.MeshStandardMaterial({color,roughness,metalness});
const rnd=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
const hex=c=>"#"+c.toString(16).padStart(6,"0");
const paint=[0xef5949,0xffc53d,0x34b8dd,0x65cd6a,0x9b83e2,0xff9860];
function mesh(p,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(G[g]||g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function canvas(w,h=w){const c=document.createElement("canvas");c.width=w;c.height=h;return [c,c.getContext("2d")]}
function tex(c,repeat=false){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function woodTexture(){const[c,g]=canvas(128);const R=rnd(17);g.fillStyle="#fff9e9";g.fillRect(0,0,128,128);for(let i=0;i<115;i++){const x=R()*128,y=R()*128;g.strokeStyle=i%2?"#fff7":"#6d412527";g.lineWidth=.5+R()*1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+25+R()*30,y+(R()-.5)*3);g.stroke()}return tex(c)}
function deckTexture(theme){const[c,g]=canvas(512,768),R=rnd(theme.deck);for(let i=0;i<16;i++){g.fillStyle=hex(i%2?theme.deck:theme.deck2);g.fillRect(0,i*48,512,48);g.fillStyle="#623f2d28";g.fillRect(0,i*48,512,2);g.fillStyle="#fff6";g.fillRect(0,i*48+2,512,2);const x=(i*112)%512;g.fillStyle="#704b3233";g.fillRect(x,i*48+4,2,42)}
  for(let i=0;i<460;i++){const x=R()*512,y=R()*768;g.strokeStyle=i%2?"#ffffff24":"#5d411b25";g.lineWidth=.4+R()*1.3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+20,y+2,x+44+R()*20,y);g.stroke()}
  // Compass watermark keeps the open ball lane visually calm.
  g.strokeStyle="#093c572b";g.lineWidth=4;g.beginPath();g.arc(256,538,72,0,Math.PI*2);g.stroke();g.beginPath();g.arc(256,538,61,0,Math.PI*2);g.stroke();g.fillStyle="#31748f2b";for(let k=0;k<4;k++){g.save();g.translate(256,538);g.rotate(k*Math.PI/2);g.beginPath();g.moveTo(0,-67);g.lineTo(13,0);g.lineTo(-13,0);g.closePath();g.fill();g.restore()}
  return tex(c);
}
function seaTexture(color){const[c,g]=canvas(256),R=rnd(color);g.fillStyle=hex(color);g.fillRect(0,0,256,256);for(let i=0;i<112;i++){const x=R()*256,y=R()*256,w=10+R()*36;g.strokeStyle=i%3?"rgba(255,255,255,"+(.12+R()*.35)+")":"#0c609823";g.lineWidth=1.2+R()*2.3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.45,y-4,x+w,y);g.stroke()}return tex(c,true)}
function skyTexture(color){const[c,g]=canvas(4,256),d=g.createLinearGradient(0,0,0,256),t=new T.Color(color);d.addColorStop(0,"#"+t.clone().offsetHSL(0,0,-.06).getHexString());d.addColorStop(1,"#"+t.clone().lerp(new T.Color(0xffffff),.62).getHexString());g.fillStyle=d;g.fillRect(0,0,4,256);return tex(c)}
function hullGeometry(depth=.58){
 const sh=new T.Shape();sh.moveTo(0,1.17);sh.bezierCurveTo(.72,.83,.94,.30,.94,-.55);sh.quadraticCurveTo(.94,-.98,.59,-1.02);sh.lineTo(-.59,-1.02);sh.quadraticCurveTo(-.94,-.98,-.94,-.55);sh.bezierCurveTo(-.94,.3,-.72,.83,0,1.17);
 const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:.09,bevelSize:.08,bevelSegments:3,curveSegments:12});g.rotateX(-Math.PI/2);return g;
}
function glyphTexture(type){const[c,g]=canvas(128);g.fillStyle="#fff9e7";g.strokeStyle="#fff9e7";g.lineWidth=9;g.lineCap=g.lineJoin="round";g.translate(64,64);
  const line=(...pts)=>{g.beginPath();g.moveTo(...pts[0]);for(let p of pts.slice(1))g.lineTo(...p);g.stroke()};
  const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  if(type==="wide"){line([-38,0],[38,0]);line([-24,-15],[-39,0],[-24,15]);line([24,-15],[39,0],[24,15])}
  else if(type==="multi"){circle(-25,12,15);circle(0,-19,15);circle(25,12,15)}
  else if(type==="slow"){line([-28,-33],[28,-33]);line([-28,33],[28,33]);line([-21,-27],[20,27],[-20,27],[21,-27]);g.beginPath();g.arc(0,0,8,0,Math.PI*2);g.fill()}
  else if(type==="life"){g.beginPath();g.moveTo(0,37);g.bezierCurveTo(-69,-7,-29,-53,0,-23);g.bezierCurveTo(29,-53,69,-7,0,37);g.fill()}
  else if(type==="anchor"){g.beginPath();g.arc(0,-33,10,0,Math.PI*2);g.stroke();line([0,-23],[0,35]);line([-19,-9],[19,-9]);g.beginPath();g.arc(0,-3,37,.14,Math.PI-.14);g.stroke();line([-36,4],[-37,24],[-20,17]);line([36,4],[37,24],[20,17])}
  else if(type==="fire"){g.beginPath();g.moveTo(0,-46);g.bezierCurveTo(26,-12,39,-25,40,9);g.bezierCurveTo(42,58,-44,54,-40,8);g.bezierCurveTo(-35,-11,-19,-19,-18,-31);g.bezierCurveTo(-10,-10,0,-13,0,-46);g.fill()}
  else if(type==="net"){g.beginPath();g.roundRect(-39,-30,78,60,9);g.stroke();for(let x=-19;x<=19;x+=19)line([x,-24],[x,24]);for(let y=-10;y<=10;y+=20)line([-33,y],[33,y])}
  else if(type==="spinach"){g.beginPath();g.ellipse(-16,-5,19,37,-.65,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(23,0,15,32,.65,0,Math.PI*2);g.fill();line([0,14],[0,36])}
  else if(type==="spray"){for(let y=-23;y<=23;y+=23){g.beginPath();g.moveTo(-39,y);g.bezierCurveTo(-19,y-22,1,y+19,38,y);g.stroke()}}
  return tex(c);
}

export class BreakerView{
  constructor(canvas,look){
    this.canvas=canvas;this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
    this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=.89;
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
    this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-6,6,10,-10,.1,90);
    this.sun=new T.DirectionalLight(0xfff1e0,2.5);this.sun.position.set(-8,16,8);this.sun.castShadow=true;this.sun.shadow.mapSize.set(1024,1024);
    Object.assign(this.sun.shadow.camera,{left:-11,right:11,top:13,bottom:-13,near:1,far:50});this.sun.shadow.bias=-.0006;
    this.scene.add(this.sun,this.sun.target,new T.HemisphereLight(0xe3f7ff,0x78a0ae,1.46));
    const rim=new T.DirectionalLight(0xc0e6ff,.60);rim.position.set(7,9,-8);this.scene.add(rim);
    this.steel=M(0xcbdde8,.33,.55);this.dark=M(0x1b4269,.62,.06);this.brass=M(0xffbf45,.34,.32);this.white=M(0xfff7e6,.48,.05);
    this.teal=M(0x31bfaf,.36,.08);this.red=M(0xef554c,.45,.05);this.wood=M(0xc58b52,.62,.02);this.gold=M(0xffcb39,.31,.27);this.gold.emissive=new T.Color(0xd87c0c);this.gold.emissiveIntensity=.12;
    this.cream=M(0xf6d69d,.52,.02);this.green=M(0x52ba53,.48,.03);
    this.world=new T.Group();this.scene.add(this.world);this.owned=[];this.paddle=new T.Group();this.scene.add(this.paddle);
    this.paddleBar=mesh(this.paddle,"round",this.wood,0,.23,0,2.95,.36,.67);this.paddleStripe=mesh(this.paddle,"round",this.brass,0,.43,0,2.83,.07,.49);this.paddleSpine=mesh(this.paddle,"round",this.teal,0,.11,0,3.1,.13,.75);
    this.ends=[-1,1].map(s=>mesh(this.paddle,"cyl",this.brass,s*1.46,.3,0,.20,.23,.20));
    // A real skinned sailor in a colorful wooden harbor skiff, physically mounted to the game plank.
    this.boat=new T.Group();this.paddle.add(this.boat);this.boat.position.set(0,-.40,1.86);
    mesh(this.boat,hullGeometry(.60),this.red,0,-.42,0,.94,1,.92);mesh(this.boat,hullGeometry(.07),this.white,0,.18,0,.92,1,.9);
    mesh(this.boat,hullGeometry(.04),this.cream,0,.30,0,.80,1,.79);mesh(this.boat,"round",this.teal,0,.32,.59,1.55,.13,.18);
    for(const x of [-.57,.57])mesh(this.boat,"round",this.wood,x,.29,-.80,.28,.21,.65);
    const helm=mesh(this.boat,"ring",this.brass,0,.95,.56,.25,.25,.25);
    for(let j=0;j<6;j++){const r=mesh(this.boat,"round",this.wood,0,.95,.56,.065,.58,.065);r.rotation.z=j*Math.PI/3}
    mesh(this.boat,"cyl",this.wood,0,.58,.56,.085,.62,.085);
    for(const x of [-.58,.58])mesh(this.paddle,"round",this.wood,x,.13,.94,.18,.14,1.77);
    const buoy=mesh(this.boat,"ring",this.white,.98,.24,.11,.23,.23,.23);buoy.rotation.y=Math.PI/2;
    for(let k=0;k<4;k++){let d=k*Math.PI/2;const a=mesh(this.boat,"round",this.red,.98,.24+Math.sin(d)*.22,.11+Math.cos(d)*.22,.11,.07,.07);a.rotation.x=d}
    this.hero=new Hero(look);this.scene.add(this.hero.root);
    this.ballVisual=new Map();this.dropVisual=new Map();this.shotVisual=new Map();
    this.shell=M(0xf6fcff,.27,.24);this.rimMat=M(0x0b6abb,.30,.14);this.ballGlow=M(0xffd35c,.34,.12);
    this.fireMat=M(0xff852d,.27,.16);this.fireMat.emissive=new T.Color(0xe15400);this.fireMat.emissiveIntensity=.45;
    this.dropMats={};this.trailColors=[];this.trailClock=0;
    this.particles=[];this.fxGroup=new T.Group();this.scene.add(this.fxGroup);
    for(let i=0;i<100;i++){const o=new T.Mesh(i%3?G.ball:G.round,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false}));o.visible=false;o.userData.life=0;this.fxGroup.add(o);this.particles.push(o)}
    this.shock=new T.Mesh(G.ring,new T.MeshBasicMaterial({color:0xffd45b,transparent:true,depthWrite:false}));this.shock.rotation.x=-Math.PI/2;this.shock.visible=false;this.scene.add(this.shock);this.shockLife=0;
    this.ray=new T.Raycaster();this.ndc=new T.Vector2();this.plane=new T.Plane(new T.Vector3(0,1,0),-.15);this.t=0;this.quality=2;this.frames=0;this.fpsTime=0;this.mode="play";this.lookData=look;this.equip(look);this.resize();addEventListener("resize",()=>this.resize());
  }
  own(x){this.owned.push(x);return x}
  clear(){
    this.scene.remove(this.world);for(const x of this.owned)x.dispose?.();
    for(const map of [this.ballVisual,this.dropVisual,this.shotVisual]){for(const o of map.values())this.scene.remove(o);map.clear()}
    this.owned=[];this.world=new T.Group();this.scene.add(this.world);this.bricks=[];this.floaters=[];this.flags=[];
    for(const o of this.particles){o.visible=false;o.userData.life=0}
    this.shock.visible=false;this.shockLife=0;
  }
  resize(){
    const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight,a=w/h;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,[1,1.3,1.7][this.quality]));this.renderer.setSize(w,h,false);
    if(this.mode==="show"){
      const ww=Math.max(4.15,a*6.9),hh=ww/a;
      Object.assign(this.camera,{left:-ww/2,right:ww/2,top:hh/2,bottom:-hh/2});
    }else{
      const ww=Math.max(11.9,a*19.5),hh=ww/a;
      Object.assign(this.camera,{left:-ww/2,right:ww/2,top:hh/2,bottom:-hh/2});
    }
    this.camera.updateProjectionMatrix();
  }
  setMode(m,lift=0){this.lift=lift;if(this.mode!==m){this.mode=m;this.resize()}}
  equip(look){
    this.lookData=look;this.hero.wear(look);
    const b=BALLS[look?.[2]||0]||BALLS[0];this.shell.color.set(b.c[0]);this.rimMat.color.set(b.c[1]);this.ballGlow.color.set(b.c[2]);
    this.trailColors=(TRAILS[look?.[3]||0]||TRAILS[0]).c;
  }
  pick(px,py){
    const b=this.canvas.getBoundingClientRect();this.ndc.set((px-b.left)/b.width*2-1,1-(py-b.top)/b.height*2);this.ray.setFromCamera(this.ndc,this.camera);const q=new T.Vector3();
    return this.ray.ray.intersectPlane(this.plane,q)?{x:T.MathUtils.clamp(q.x,-HALF_X,HALF_X),z:PADDLE_Z}:null;
  }
  build(r){
    this.run=r;this.clear();const l=r.level,t=l.theme,g=this.world,R=rnd((l.i%4294967296)*487+53);
    this.scene.background=this.own(skyTexture(t.sky));this.scene.fog=new T.Fog(t.sky,33,76);
    const floor=this.own(new T.MeshStandardMaterial({map:this.own(deckTexture(t)),roughness:.62,metalness:.02}));
    const grain=this.own(woodTexture()),wood=this.own(new T.MeshStandardMaterial({color:t.frame,map:grain,roughness:.66}));
    const accent=this.own(M(t.accent,.40,.1)),rail=this.own(M(t.frame,.45,.05)),leaf=this.own(M(t.leaf,.62,.02)),trunk=this.own(M(0xb17d48,.76)),sand=this.own(M(t.kind==="ice"?0xf2faff:0xffe3a4,.8));
    const colors=paint.map(c=>this.own(M(c,.51,.02)));
    this.waterTex=this.own(seaTexture(t.sea));this.waterTex.repeat.set(7,9);
    const sea=this.own(new T.MeshStandardMaterial({map:this.waterTex,roughness:.35,metalness:.04}));mesh(g,"box",sea,0,-1.18,0,90,.15,90).castShadow=false;
    mesh(g,"round",wood,0,-.40,0,10.28,.66,15.78);
    mesh(g,"round",this.white,0,-.15,0,10.12,.28,15.44);
    const plane=mesh(g,this.own(new T.PlaneGeometry(9.68,14.89)),floor,0,.055,0);plane.rotation.x=-Math.PI/2;plane.castShadow=false;
    for(const s of [-1,1]){
      mesh(g,"round",rail,s*4.96,.21,0,.32,.48,15.56);mesh(g,"round",this.white,s*4.96,.49,0,.26,.09,15.43);
      for(let z=-7.0,j=0;z<7.35;z+=1.15,j++){
        mesh(g,"cyl",this.brass,s*4.96,.55,z,.072,.04,.072);
        mesh(g,"round",j%2?accent:rail,s*5.11,-.15,z,.095,.35,.92);
        if(j%3===0){const px=s*5.42;mesh(g,"cyl",this.white,px,-.01,z,.10,.8,.10);mesh(g,"cyl",this.brass,px,.39,z,.13,.10,.13);const fl=mesh(g,"flag",colors[(j+(s===1?2:0))%colors.length],px,.23,z+.06,.05,.34,.36);fl.rotation.x=Math.PI/2;this.flags.push(fl)}
      }
    }
    mesh(g,"round",rail,0,.23,-7.54,10.14,.50,.32);mesh(g,"round",accent,0,.49,-7.54,10.13,.08,.29);
    for(const s of [-1,1]){
      mesh(g,"round",this.white,s*3.72,-.11,7.53,2.61,.12,.31);
      // Edge buoys and a striped lamp frame the board without occupying the ball lane.
      for(let k=0;k<3;k++){
        const a=new T.Group();a.position.set(s*5.78,-.89,-4.7+k*4.35);g.add(a);
        for(let j=0;j<3;j++)mesh(a,"cyl",j%2?this.white:this.red,0,.12+j*.22,0,.30-j*.045,.22,.30-j*.045);
        mesh(a,"ball",accent,0,.79,0,.14,.14,.14);this.floaters.push({a,base:-.89,phase:R()*6});
      }
      const island=mesh(g,"round",sand,s*5.70,-.92,-8.35,2.18,.45,1.82);island.castShadow=false;
      if(t.kind==="jungle"||t.kind==="wood"&&s<0){
        mesh(g,"cyl",trunk,s*5.62,-.02,-8.38,.12,1.65,.12);
        for(let k=0;k<6;k++){const a=k*Math.PI/3,f=mesh(g,"cone",leaf,s*5.62+Math.cos(a)*.45,.85,-8.38+Math.sin(a)*.45,.22,1.10,.31);f.rotation.z=Math.cos(a)*1.30;f.rotation.x=Math.sin(a)*1.30}
      }else if(t.kind==="ice"){for(let j=0;j<3;j++)mesh(g,"cone",this.white,s*(5.1+j*.34),-.17+j*.1,-8.5+j*.16,.39,1.25+j*.15,.45)}
      else {for(let j=0;j<4;j++)mesh(g,"cyl",j%2?this.white:this.red,s*5.64,-.55+j*.43,-8.4,.32-j*.03,.45,.32-j*.03);mesh(g,"ball",this.gold,s*5.64,1.06,-8.4,.24,.24,.24);}
    }
    // Visual rescue net across the bottom edge; its collision is in Run.
    this.netVisual=new T.Group();g.add(this.netVisual);const nm=this.own(new T.MeshBasicMaterial({color:0xffffb2,transparent:true,opacity:.62}));
    for(let i=0;i<20;i++){const x=-4.55+i*.48;mesh(this.netVisual,"round",nm,x,.25,7.12,.036,.05,.70).castShadow=false}
    for(const z of [6.82,7.08,7.38])mesh(this.netVisual,"round",nm,0,.25,z,9.25,.04,.035).castShadow=false;
    this.netVisual.visible=r.net>0;
    for(const b of r.bricks){
      const a=new T.Group();a.position.set(b.x,.06,b.z);g.add(a);
      const material=this.own(new T.MeshStandardMaterial({color:b.type==="barrel"?0xe74a34:b.type==="chest"?0xbe783e:b.color,map:grain,roughness:b.maxHp>1?.43:.66,metalness:b.maxHp>1?.26:.02,emissive:b.color,emissiveIntensity:.02}));
      mesh(a,"round",material,0,.23,0,b.w,.45,b.h);
      mesh(a,"round",this.dark,0,.034,0,b.w+.015,.11,b.h+.015);
      for(const s of [-1,1]){
        mesh(a,"round",b.maxHp>1?this.steel:this.cream,s*b.w*.36,.48,0,.09,.046,b.h*.85);
        for(const z of [-1,1])mesh(a,"cyl",b.maxHp>1?this.dark:this.brass,s*b.w*.36,.515,z*b.h*.28,.047,.035,.047);
      }
      if(b.type==="barrel"){mesh(a,"round",this.brass,0,.48,0,b.w*.46,.09,b.h*.9);mesh(a,"cyl",this.red,0,.54,0,.15,.09,.15);mesh(a,"round",this.gold,.10,.58,0,.22,.075,.07)}
      if(b.type==="chest"){mesh(a,"round",this.gold,0,.50,0,b.w*.84,.13,b.h*.78);mesh(a,"round",this.wood,0,.55,0,b.w*.16,.06,b.h*.9);mesh(a,"round",this.brass,0,.38,b.h*.51,.21,.20,.06);mesh(a,"cyl",this.dark,0,.40,b.h*.56,.04,.035,.04).rotation.x=Math.PI/2}
      const marks=[];if(b.maxHp>1)for(let k=0;k<b.maxHp;k++){const q=mesh(a,"round",this.white,(k-(b.maxHp-1)/2)*.19,.49,0,.11,.045,.15);marks.push(q)}
      if(b.drop&&b.type==="wood")mesh(a,"ring",this.gold,0,.49,0,.12,.12,.12).rotation.x=Math.PI/2;
      this.bricks.push({a,material,marks});
    }
    this.resize();
  }
  makeBall(q){
    const a=new T.Group();this.scene.add(a);
    const body=mesh(a,"ball",this.shell,0,0,0,q.r,q.r,q.r);const accent=mesh(a,"ring",this.rimMat,0,0,0,q.r*.985,q.r*.985,q.r*.985);accent.rotation.x=Math.PI/2;
    const strip=mesh(a,"ring",this.ballGlow,0,0,0,q.r*.985,q.r*.985,q.r*.985);strip.rotation.y=Math.PI/2;
    a.userData.body=body;return a;
  }
  makeDrop(d){
    const a=new T.Group();this.scene.add(a);
    if(!this.dropMats[d.type]){
      const q=POWERS[d.type]||POWERS.wide,base=M(q.color,.39,.14);
      this.dropMats[d.type]={base,icon:new T.MeshBasicMaterial({map:glyphTexture(d.type),transparent:true,depthWrite:false})};
    }
    const m=this.dropMats[d.type];
    mesh(a,"cyl",this.brass,0,.12,0,.32,.20,.32);mesh(a,"cyl",m.base,0,.23,0,.28,.13,.28);
    mesh(a,"cyl",m.base,0,.31,0,.272,.035,.272);const icon=mesh(a,"plane",m.icon,0,.34,0,.44,.44,1);icon.rotation.x=-Math.PI/2;icon.castShadow=false;
    return a;
  }
  emitParticles(x,z,color,count=7,speed=2.2){
    for(let i=0;i<count;i++){
      const o=this.particles.find(a=>a.userData.life<=0);if(!o)break;
      const angle=Math.random()*Math.PI*2,v=speed*(.38+Math.random()*.72),size=.05+Math.random()*.09;
      o.userData={life:.45+Math.random()*.38,max:.83,vx:Math.cos(angle)*v,vz:Math.sin(angle)*v,vy:1.1+Math.random()*1.8,size};
      o.material.color.set(color);o.material.opacity=.95;o.visible=true;o.scale.setScalar(size);o.position.set(x,.40,z);
    }
  }
  effect(e){
    const x=e.x??this.run?.p.x??0,z=e.z??PADDLE_Z;
    if(e.name==="brick")this.emitParticles(x,z,e.color||0xffce57,e.kind==="chest"?13:7);
    else if(e.name==="blast"){this.emitParticles(x,z,0xffa647,22,3.3);this.shock.position.set(x,.62,z);this.shock.visible=true;this.shockLife=.55}
    else if(POWERS[e.name]||e.name==="power"||e.name==="netCatch"||e.name==="anchorCatch"){this.emitParticles(x,z,POWERS[e.name]?.color||0x84d85b,10)}
    else if(e.name==="win"){this.emitParticles(x,z,0xffdc50,28,3.3)}
  }
  render(dt,r){
    this.t+=dt;const p=r.p,show=this.mode==="show";
    this.waterTex.offset.y=this.t*.026;this.waterTex.offset.x=Math.sin(this.t*.36)*.018;
    for(const item of this.floaters)item.a.position.y=item.base+Math.sin(this.t*2.3+item.phase)*.09;
    for(const [i,f] of this.flags.entries())f.rotation.z=Math.sin(this.t*3+i*.7)*.2;
    const px=show?0:p.x;
    this.paddle.position.set(px,0,PADDLE_Z);this.boat.rotation.z=show?Math.sin(this.t*1.5)*.017:-p.vx*.008;
    const half=show?1.47:p.r;this.paddleBar.scale.x=half*2;this.paddleStripe.scale.x=half*1.88;this.paddleSpine.scale.x=half*2.05;
    this.ends.forEach((q,i)=>q.position.x=(i?1:-1)*half*.95);
    this.hero.root.scale.setScalar(show?1.32:1.16);this.hero.root.position.set(px,-.04,PADDLE_Z+1.86);
    this.hero.update(Math.max(.001,dt),{...p,dir:1,yaw:show?Math.sin(this.t*.7)*.30+.10:(p.vx/14)*.35+.18,vs:Math.abs(p.vx),punch:p.golden?.20:0,combo:0},show?"idle":r.status==="won"?"win":"steer");
    this.hero.root.visible=true;
    for(const [i,o] of this.bricks.entries()){const b=r.bricks[i];o.a.visible=!b.dead;o.material.emissiveIntensity=.025+b.lit*1.9;o.marks.forEach((m,j)=>m.visible=j<b.hp);o.a.scale.y=1+b.lit*.20;}
    this.netVisual.visible=!show&&r.net>0;
    const balls=new Set(r.balls.map(q=>q.id));for(const [id,a] of this.ballVisual)if(!balls.has(id)){this.scene.remove(a);this.ballVisual.delete(id)}
    for(const q of r.balls){
      let a=this.ballVisual.get(q.id);if(!a){a=this.makeBall(q);this.ballVisual.set(q.id,a)}
      a.visible=!show||q===r.balls[0];a.scale.setScalar(show?1.65:1);a.position.set(show?-.96:q.x,show?.63+Math.sin(this.t*3)*.08:.31,show?PADDLE_Z+1.15:q.z);
      a.userData.body.material=r.p.golden?this.gold:r.fire?this.fireMat:this.shell;
      const speed=Math.hypot(q.vx,q.vz);if(speed>.1&&!q.serve)a.rotateOnWorldAxis(new T.Vector3(q.vz,0,-q.vx).normalize(),speed*dt/q.r);
      else if(show)a.rotation.y+=dt*.8;
    }
    const drops=new Set(r.drops.map(q=>q.id));for(const [id,a] of this.dropVisual)if(!drops.has(id)){this.scene.remove(a);this.dropVisual.delete(id)}
    for(const d of r.drops){let a=this.dropVisual.get(d.id);if(!a){a=this.makeDrop(d);this.dropVisual.set(d.id,a)}a.visible=!show;a.position.set(d.x,.09+Math.sin(this.t*6+d.id)*.05,d.z);a.rotation.y=Math.sin(this.t*2+d.id)*.2}
    const shots=new Set(r.shots.map(q=>q.id));for(const [id,a] of this.shotVisual)if(!shots.has(id)){this.scene.remove(a);this.shotVisual.delete(id)}
    for(const q of r.shots){let a=this.shotVisual.get(q.id);if(!a){a=mesh(this.scene,"ball",this.teal,q.x,.30,q.z,.12,.12,.23);this.shotVisual.set(q.id,a)}a.visible=!show;a.position.set(q.x,.28,q.z)}
    // Trail customization is visible in both the wardrobe preview and the real ball flight.
    const q=r.balls.find(b=>!b.serve)||r.balls[0];this.trailClock-=dt;
    if(this.trailColors.length&&q&&this.trailClock<=0&&(show||!q.serve)){this.trailClock=show?.15:.069;const o=this.particles.find(a=>a.userData.life<=0);if(o){o.userData={life:.43,max:.43,vx:0,vy:.2,vz:0,size:.12};o.position.set(show?-.96+Math.sin(this.t*4)*.10:q.x,show?.66:.37,show?PADDLE_Z+1.15:q.z);o.material.color.set(this.trailColors[Math.floor(this.t*11)%this.trailColors.length]);o.material.opacity=.8;o.visible=true;o.scale.setScalar(.12)}}
    for(const o of this.particles){const u=o.userData;if(u.life<=0)continue;u.life-=dt;if(u.life<=0){o.visible=false;continue}u.vy-=dt*3.6;o.position.x+=u.vx*dt;o.position.z+=u.vz*dt;o.position.y=Math.max(.11,o.position.y+u.vy*dt);const f=Math.max(0,u.life/u.max);o.material.opacity=f*.8;o.scale.setScalar(u.size*(.55+f*.65));}
    this.shockLife=Math.max(0,this.shockLife-dt);this.shock.visible=this.shockLife>0;if(this.shock.visible){this.shock.scale.setScalar(.2+(1-this.shockLife/.55)*1.7);this.shock.material.opacity=this.shockLife/.55}
    if(show){const target=new T.Vector3(0,1.19+(this.lift||0),PADDLE_Z+1.70);this.camera.position.copy(target).add(new T.Vector3(0,4.4,9));this.camera.lookAt(target)}
    else{this.camera.position.set(0,18.0,13.2);this.camera.lookAt(0,0,.24)}
    this.renderer.render(this.scene,this.camera);this.frames++;this.fpsTime+=dt;
    if(this.fpsTime>3.5){if(this.frames/this.fpsTime<23&&this.quality>0){this.quality--;if(!this.quality)this.renderer.shadowMap.enabled=false;this.resize()}this.frames=0;this.fpsTime=0}
  }
}
