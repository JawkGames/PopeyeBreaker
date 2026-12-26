import {level,HALF_X,HALF_Z,PADDLE_Z} from "./levels.js";
import {POWERS} from "../config.js";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),hyp=Math.hypot, R=.23,MAX_BALLS=5,MAX_CHARGES=5;
export function reflectX(x){const width=2*(HALF_X-R),k=((x+HALF_X-R)%(width*2)+width*2)%(width*2);return (k>width?width*2-k:k)-HALF_X+R}
const newBall=(id,x)=>({id,x,z:PADDLE_Z-.55,vx:0,vz:0,r:R,serve:true});
export class Run {
  constructor(index,{hearts=3,power=2,magnet=0,paddle=0,time=0,shield=0}={}){
    this.index=index;this.level=level(index);const l=this.level;
    const startHearts=clamp(Math.floor(hearts),3,5);
    this.p={x:0,z:PADDLE_Z,vx:0,r:l.paddle,hearts:startHearts,maxHearts:startHearts,inv:0,golden:0,hurt:0,state:"idle"};
    this.skills={magnet:clamp(magnet,0,3),paddle:clamp(paddle,0,3)};
    this.balls=[newBall(0,0)];this.nextId=1;this.bricks=l.bricks.map(b=>({...b,dead:false,lit:0,cool:0}));
    this.drops=[];this.shots=[];this.time=0;this.remaining=l.limit+clamp(time,0,60);this.initialTime=this.remaining;this.power=clamp(power,1,MAX_CHARGES);
    this.collected=0;this.score=0;this.coins=0;this.continues=0;this.status="play";this.events=[];
    this.wide=0;this.slow=0;this.fire=0;this.anchor=0;this.net=shield?900:0;this.spray=0;this.sprayClock=0;
    this.lostBalls=0;this.serveHeld=false;this.combo=0;this.lastHit=0;this.boostDrops=0;
  }
  get progress(){return this.collected/this.level.goal}
  get serve(){return this.balls.some(b=>b.serve)}
  get piercing(){return this.p.golden>0||this.fire>0}
  emit(name,meta={}){this.events.push({name,...meta})}
  speedFor(){return Math.min(13.6,this.level.speed*(this.slow>0?.76:1)+(this.p.golden?.9:this.fire?.45:0)+Math.min(2.0,this.collected*.032))}
  addCharge(){if(this.power>=MAX_CHARGES)return false;this.power++;return true}
  boost(){
    if(this.status!=="play"||!this.power||this.p.golden>0)return false;
    this.power--;this.p.golden=7;this.wide=Math.max(this.wide,7);this.emit("power",{x:this.p.x,z:PADDLE_Z});return true;
  }
  launch(){
    const held=this.balls.filter(b=>b.serve);
    if(!held.length||this.status!=="play")return false;
    const speed=this.speedFor();
    for(const [i,b] of held.entries()){
      const phase=((this.index%4096)+this.time*2.2);
      const vx=clamp(Math.sin(phase)*.25+.28+(i-(held.length-1)/2)*.1,-.65,.65);
      b.serve=false;b.vx=vx*speed;b.vz=-Math.sqrt(speed**2-b.vx**2);
    }
    this.emit("launch",{x:this.p.x,z:PADDLE_Z});return true;
  }
  reset(){this.balls=[newBall(this.nextId++,this.p.x)];this.combo=0;this.serveHeld=false}
  // All damage, including chain reactions and foam shots, passes through this path.
  damageBrick(b,amount,blast=false,visited=new Set()){
    if(this.status!=="play"||b.dead||(!blast&&b.cool>0)||visited.has(b.id))return false;
    visited.add(b.id);b.hp=Math.max(0,b.hp-amount);b.lit=.18;b.cool=.10;this.lastHit=this.time;
    this.score+=20;
    if(b.hp>0){this.emit("hit",{x:b.x,z:b.z,color:b.color});return true}
    b.dead=true;this.collected++;this.combo++;
    this.score+=100+b.maxHp*35+Math.min(100,this.combo*6)+(b.type==="chest"?150:0);
    this.coins+=b.type==="chest"?12:3;
    this.emit("brick",{x:b.x,z:b.z,color:b.color,kind:b.type,combo:this.combo});
    if(b.drop)this.drops.push({id:b.id,x:b.x,z:b.z,type:b.drop});
    if(this.collected%8===0)this.power=Math.min(MAX_CHARGES,this.power+1);
    if(b.type==="barrel"){
      this.emit("blast",{x:b.x,z:b.z,color:0xffaa29});
      for(const near of this.bricks)if(!near.dead&&Math.abs(near.x-b.x)<1.4&&Math.abs(near.z-b.z)<1.04)this.damageBrick(near,1,true,visited);
    }
    if(this.collected===this.level.goal&&this.status==="play"){
      this.status="won";this.score+=Math.floor(this.remaining)*3+this.p.hearts*200;this.coins+=15+this.level.world;this.emit("win",{x:this.p.x,z:PADDLE_Z});
    }
    return true;
  }
  hitBrick(q,b){return this.damageBrick(b,this.p.golden?2:1)}
  pickup(d){
    if(!POWERS[d.type])return false;
    this.boostDrops++;this.emit(d.type,{x:d.x??this.p.x,z:d.z??PADDLE_Z});
    const duration=POWERS[d.type].duration;
    switch(d.type){
      case"wide":this.wide=Math.max(this.wide,duration);break;
      case"slow":this.slow=Math.max(this.slow,duration);break;
      case"anchor":this.anchor=Math.max(this.anchor,duration);break;
      case"fire":this.fire=Math.max(this.fire,duration);break;
      case"net":this.net=Math.max(this.net,duration);break;
      case"spray":this.spray=Math.max(this.spray,duration);this.sprayClock=0;break;
      case"spinach":if(!this.addCharge())this.coins+=5;break;
      case"life":this.p.hearts=Math.min(this.p.maxHearts+2,this.p.hearts+1);break;
      case"multi":{
        const b=this.balls.find(x=>!x.serve&&!x.dead);
        if(b&&this.balls.length<MAX_BALLS){const v=hyp(b.vx,b.vz)||this.speedFor(),ang=Math.atan2(b.vx,-b.vz);
          for(const s of [-1,1])if(this.balls.length<MAX_BALLS)this.balls.push({id:this.nextId++,x:b.x,z:b.z,r:R,serve:false,vx:Math.sin(ang+s*.40)*v,vz:-Math.cos(ang+s*.40)*v});
        }else if(this.serve&&this.balls.length<MAX_BALLS){this.balls.push(newBall(this.nextId++,this.p.x));}
        break;
      }
    }
    return true;
  }
  tickSpray(dt){
    if(this.spray>0){
      this.sprayClock-=dt;
      if(this.sprayClock<=0&&this.shots.length<16){this.sprayClock=.58;for(const d of [-1,1])this.shots.push({id:this.nextId++,x:clamp(this.p.x+d*this.p.r*.52,-HALF_X+.14,HALF_X-.14),z:PADDLE_Z-.6});this.emit("sprayShot")}
    }
    for(const q of this.shots){
      const oz=q.z;q.z-=14*dt;
      const b=this.bricks.find(b=>!b.dead&&b.cool<=0&&Math.abs(q.x-b.x)<b.w/2+.09&&q.z<=b.z+b.h/2+.1&&oz>=b.z-b.h/2-.1);
      if(b){this.damageBrick(b,1);q.dead=true}
      if(q.z<-HALF_Z)q.dead=true;
      if(this.status!=="play")break;
    }
    this.shots=this.shots.filter(q=>!q.dead);
  }
  step(dt,input={}){
    this.events=[];if(this.status!=="play")return;
    dt=clamp(dt,0,.033);const p=this.p,l=this.level;this.time+=dt;this.remaining=Math.max(0,this.remaining-dt);
    if(!this.remaining){this.status="lost";p.hearts=0;this.emit("timeout");return}
    p.golden=Math.max(0,p.golden-dt);
    for(const k of ["wide","slow","fire","anchor","net","spray"])this[k]=Math.max(0,this[k]-dt);
    for(const b of this.bricks){b.cool=Math.max(0,b.cool-dt);b.lit=Math.max(0,b.lit-dt)}
    p.r=(l.paddle+this.skills.paddle*.085)*(this.wide>0?1.38:1);
    let desired=(input.x||0)*12.8;
    if(input.target&&Number.isFinite(input.target.x))desired=clamp((input.target.x-p.x)*16,-14,14);
    p.vx+=(desired-p.vx)*Math.min(1,dt*13);
    p.x=clamp(p.x+p.vx*dt,-HALF_X+p.r,HALF_X-p.r);
    if((p.x<=-HALF_X+p.r&&p.vx<0)||(p.x>=HALF_X-p.r&&p.vx>0))p.vx=0;
    p.state=Math.abs(p.vx)>.7?"run":"idle";
    this.balls.filter(b=>b.serve).forEach((b,i,a)=>{b.x=p.x+(i-(a.length-1)/2)*.49;b.z=PADDLE_Z-.55;});
    if(input.launch&&!this.serveHeld)this.launch();this.serveHeld=Boolean(input.launch);
    this.tickSpray(dt);if(this.status!=="play")return;
    for(let sub=0;sub<4&&this.status==="play";sub++){
      const st=dt/4;
      for(const q of this.balls){
        if(q.serve||q.dead)continue;
        const speed=this.speedFor(),v=hyp(q.vx,q.vz)||speed;q.vx*=speed/v;q.vz*=speed/v;
        let oz=q.z;q.x+=q.vx*st;q.z+=q.vz*st;
        if(q.x<-HALF_X+q.r){q.x=-HALF_X+q.r;q.vx=Math.abs(q.vx);this.emit("wall")}
        if(q.x>HALF_X-q.r){q.x=HALF_X-q.r;q.vx=-Math.abs(q.vx);this.emit("wall")}
        if(q.z<-HALF_Z+q.r){q.z=-HALF_Z+q.r;q.vz=Math.abs(q.vz);this.emit("wall")}
        if(q.vz>0&&oz<=PADDLE_Z-R&&q.z>=PADDLE_Z-R&&Math.abs(q.x-p.x)<=p.r+q.r){
          if(this.anchor>0){this.anchor=0;q.serve=true;q.x=p.x;q.z=PADDLE_Z-.55;q.vx=q.vz=0;this.serveHeld=false;this.emit("anchorCatch",{x:p.x,z:PADDLE_Z});continue;}
          const offset=clamp((q.x-p.x)/p.r,-.93,.93);
          let angle=clamp(offset*1.06+p.vx*.014,-1.10,1.10);
          // Break a repetitive empty orbit: a subtle nudge toward remaining cargo
          // after a long period without contact, never an automatic clear.
          if(this.time-this.lastHit>11){
            const target=this.bricks.filter(b=>!b.dead).sort((a,b)=>b.z-a.z||Math.abs(q.x-a.x)-Math.abs(q.x-b.x))[0];
            if(target){const aim=Math.atan2(target.x-q.x,PADDLE_Z-target.z);angle=clamp(angle*.55+aim*.45,-1.10,1.10)}
          }
          q.z=PADDLE_Z-.25;q.vx=Math.sin(angle)*speed;q.vz=-Math.cos(angle)*speed;
          if(Math.abs(q.vx)<.48){q.vx=(offset<0?-1:1)*.54;q.vz=-Math.sqrt(speed**2-q.vx**2)}
          this.combo=0;this.emit("bounce",{x:q.x,z:q.z});
        }
        for(const b of this.bricks){
          if(b.dead||b.cool>0||Math.abs(q.x-b.x)>b.w/2+q.r||Math.abs(q.z-b.z)>b.h/2+q.r)continue;
          const px=b.w/2+q.r-Math.abs(q.x-b.x),pz=b.h/2+q.r-Math.abs(q.z-b.z);
          if(this.hitBrick(q,b)&&!this.piercing){
            if(px<pz){q.x=b.x+Math.sign(q.x-b.x||q.vx||1)*(b.w/2+q.r+.01);q.vx=-q.vx}
            else{q.z=b.z+Math.sign(q.z-b.z||q.vz||1)*(b.h/2+q.r+.01);q.vz=-q.vz}
            if(Math.abs(q.vz)<1.15)q.vz=Math.sign(q.vz||1)*1.15;
          }
          if(this.status!=="play")break;
        }
        if(q.z>HALF_Z+.2){
          if(this.net>0){this.net=0;q.serve=true;q.x=p.x;q.z=PADDLE_Z-.55;q.vx=q.vz=0;this.serveHeld=false;this.emit("netCatch",{x:p.x,z:PADDLE_Z})}
          else{q.dead=true;this.emit("drain",{x:q.x,z:q.z})}
        }
        if(this.status!=="play")break;
      }
    }
    this.balls=this.balls.filter(b=>!b.dead);
    if(this.status!=="play")return;
    if(!this.balls.length){p.hearts--;this.lostBalls++;if(p.hearts<=0){this.status="lost";this.emit("lost");return}this.reset()}
    for(const d of this.drops){
      const oz=d.z;d.z+=3.6*dt;
      const magnet=this.skills.magnet;
      if(magnet&&d.z>PADDLE_Z-2.8&&Math.abs(d.x-p.x)<p.r+magnet*.75+1)d.x+=(p.x-d.x)*Math.min(.24,dt*magnet*3.2);
      if(oz<=PADDLE_Z+.55&&d.z>=PADDLE_Z-.55&&Math.abs(d.x-p.x)<p.r+.28+magnet*.20){this.pickup(d);d.dead=true}
      if(d.z>HALF_Z)d.dead=true;
    }
    this.drops=this.drops.filter(d=>!d.dead);
  }
  continueRun(){
    if(this.status!=="lost"||this.continues>=2)return false;
    this.continues++;this.status="play";this.p.hearts=this.p.maxHearts;this.remaining=Math.max(100,this.remaining+100);this.power=Math.max(1,this.power);this.reset();return true;
  }
  stars(){return this.continues?1:this.lostBalls===0&&this.remaining>this.initialTime*.2?3:2}
}
