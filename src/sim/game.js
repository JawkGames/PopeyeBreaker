import {level,HALF_X,HALF_Z,PADDLE_Z} from "./levels.js";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),hyp=Math.hypot;
export function reflectX(x){let width=2*(HALF_X-.23),k=((x+HALF_X-.23)%(width*2)+width*2)%(width*2);return (k>width?width*2-k:k)-HALF_X+.23}
export class Run{
constructor(index,{hearts=3}={}){this.index=index;this.level=level(index);let l=this.level;this.p={x:0,z:PADDLE_Z,vx:0,r:l.paddle,hearts,maxHearts:hearts,inv:0,golden:0,hurt:0,state:"idle"};this.balls=[{id:0,x:0,z:PADDLE_Z-.55,vx:0,vz:0,r:.23,serve:true}];this.nextId=1;this.bricks=l.bricks.map(b=>({...b,dead:false,lit:0,cool:0}));this.drops=[];this.time=0;this.remaining=l.limit;this.power=2;this.collected=0;this.score=0;this.coins=0;this.continues=0;this.status="play";this.events=[];this.wide=0;this.slow=0;this.lostBalls=0;this.serveHeld=false;this.combo=0;this.lastHit=0;this.boostDrops=0}
get progress(){return this.collected/this.level.goal}get serve(){return this.balls.some(b=>b.serve)}
emit(name,meta={}){this.events.push({name,...meta})}
boost(){if(this.status!=="play"||!this.power||this.p.golden>0)return false;this.power--;this.p.golden=7;this.wide=Math.max(this.wide,7);this.emit("power");return true}
launch(){let b=this.balls.find(b=>b.serve);if(!b||this.status!=="play")return false;b.serve=false;b.vx=(Math.sin(this.time*2.2+this.index)*.25+.28)*this.level.speed;b.vz=-Math.sqrt(this.level.speed**2-b.vx**2);this.emit("launch");return true;}
reset(){this.balls=[{id:this.nextId++,x:this.p.x,z:PADDLE_Z-.55,vx:0,vz:0,r:.23,serve:true}];this.combo=0;this.serveHeld=false}
hitBrick(q,b){if(b.dead||b.cool>0)return false;b.hp-=this.p.golden?2:1;b.lit=.18;b.cool=.10;this.lastHit=this.time;this.score+=20;if(b.hp<=0){b.dead=true;this.collected++;this.combo++;this.score+=100+b.maxHp*35+Math.min(100,this.combo*6);this.coins+=3;this.emit("brick");if(b.drop)this.drops.push({id:b.id,x:b.x,z:b.z,type:b.drop});if(this.collected%8===0)this.power=Math.min(3,this.power+1);if(this.collected===this.level.goal){this.status="won";this.score+=Math.floor(this.remaining)*3+this.p.hearts*200;this.coins+=15+this.level.world;this.emit("win")}}else this.emit("hit");return true}
pickup(d){this.boostDrops++;this.emit(d.type);if(d.type==="wide")this.wide=12;else if(d.type==="slow")this.slow=9;else if(d.type==="life")this.p.hearts=Math.min(this.p.maxHearts+2,this.p.hearts+1);else if(d.type==="multi"){let b=this.balls.find(x=>!x.serve);if(b&&this.balls.length<4){let v=hyp(b.vx,b.vz)||this.level.speed,ang=Math.atan2(b.vx,-b.vz);for(let s of [-1,1])if(this.balls.length<4)this.balls.push({id:this.nextId++,x:b.x,z:b.z,r:.23,serve:false,vx:Math.sin(ang+s*.43)*v,vz:-Math.cos(ang+s*.43)*v})}}}
step(dt,input={}){this.events=[];if(this.status!=="play")return;dt=clamp(dt,0,.033);let p=this.p,l=this.level;this.time+=dt;this.remaining=Math.max(0,this.remaining-dt);if(!this.remaining){this.status="lost";p.hearts=0;this.emit("timeout");return}p.golden=Math.max(0,p.golden-dt);this.wide=Math.max(0,this.wide-dt);this.slow=Math.max(0,this.slow-dt);for(let b of this.bricks){b.cool=Math.max(0,b.cool-dt);b.lit=Math.max(0,b.lit-dt)}
p.r=l.paddle*(this.wide>0?1.38:1);let desired=(input.x||0)*12.8;if(input.target&&Number.isFinite(input.target.x))desired=clamp((input.target.x-p.x)*15,-14,14);p.vx+=(desired-p.vx)*Math.min(1,dt*12);p.x=clamp(p.x+p.vx*dt,-HALF_X+p.r,HALF_X-p.r);p.state=Math.abs(p.vx)>.7?"run":"idle";
for(let b of this.balls)if(b.serve){b.x=p.x;b.z=PADDLE_Z-.55}
if(input.launch&&!this.serveHeld)this.launch();this.serveHeld=Boolean(input.launch);
for(let sub=0;sub<4&&this.status==="play";sub++){let st=dt/4;for(let q of this.balls){if(q.serve||q.dead)continue;let speed=l.speed*(this.slow>0?.76:1)+(this.p.golden?.9:0)+Math.min(2.7,this.collected*.035);let v=hyp(q.vx,q.vz)||speed;q.vx*=speed/v;q.vz*=speed/v;let ox=q.x,oz=q.z;q.x+=q.vx*st;q.z+=q.vz*st;
if(q.x<-HALF_X+q.r){q.x=-HALF_X+q.r;q.vx=Math.abs(q.vx);this.emit("wall")}if(q.x>HALF_X-q.r){q.x=HALF_X-q.r;q.vx=-Math.abs(q.vx);this.emit("wall")}if(q.z<-HALF_Z+q.r){q.z=-HALF_Z+q.r;q.vz=Math.abs(q.vz);this.emit("wall")}
if(q.vz>0&&oz<=PADDLE_Z-.23&&q.z>=PADDLE_Z-.23&&Math.abs(q.x-p.x)<=p.r+q.r){let offset=clamp((q.x-p.x)/p.r,-.93,.93),angle=offset*1.06+p.vx*.015;q.z=PADDLE_Z-.25;q.vx=Math.sin(angle)*speed;q.vz=-Math.max(3.1,Math.cos(angle)*speed);if(Math.abs(q.vx)<.7)q.vx=(offset<0?-1:1)*.82;this.combo=0;this.emit("bounce")}
for(let b of this.bricks){if(b.dead||b.cool>0||Math.abs(q.x-b.x)>b.w/2+q.r||Math.abs(q.z-b.z)>b.h/2+q.r)continue;let px=b.w/2+q.r-Math.abs(q.x-b.x),pz=b.h/2+q.r-Math.abs(q.z-b.z);if(this.hitBrick(q,b)&&!this.p.golden){if(px<pz){q.x=b.x+Math.sign(q.x-b.x||q.vx)*(b.w/2+q.r+.01);q.vx=-q.vx}else{q.z=b.z+Math.sign(q.z-b.z||q.vz)*(b.h/2+q.r+.01);q.vz=-q.vz}}if(this.status!=="play")break}
if(q.z>HALF_Z+.45){q.dead=true;this.emit("drain")}
}}
this.balls=this.balls.filter(b=>!b.dead);if(this.status!=="play")return;if(!this.balls.length){p.hearts--;this.lostBalls++;if(p.hearts<=0){this.status="lost";this.emit("lost");return}this.reset()}
for(let d of this.drops){d.z+=3.6*dt;if(d.z>=PADDLE_Z-.55&&d.z<=PADDLE_Z+.55&&Math.abs(d.x-p.x)<p.r+.28){this.pickup(d);d.dead=true}if(d.z>HALF_Z)d.dead=true}this.drops=this.drops.filter(d=>!d.dead)
}
continueRun(){if(this.status!=="lost"||this.continues>=2)return false;this.continues++;this.status="play";this.p.hearts=this.p.maxHearts;this.remaining=Math.max(75,this.remaining+75);this.power=Math.max(1,this.power);this.reset();return true}
stars(){return this.continues?1:this.lostBalls===0&&this.remaining>this.level.limit*.2?3:2}
}
