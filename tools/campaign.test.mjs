import test from "node:test";import assert from "node:assert/strict";import {Run,reflectX} from "../src/sim/game.js";import {ORIGINAL_COUNT,PADDLE_Z,HALF_X} from "../src/sim/levels.js";
export function pilot(r){let p=r.p,ball=r.balls.find(b=>b.serve);if(ball)return{target:{x:0},launch:true};let q=r.balls.filter(b=>b.vz>0).sort((a,b)=>(PADDLE_Z-a.z)/a.vz-(PADDLE_Z-b.z)/b.vz)[0];if(!q){let d=r.drops.filter(d=>d.z>3.8).sort((a,b)=>b.z-a.z)[0];return{target:{x:d?.x??0}}}let t=(PADDLE_Z-.25-q.z)/q.vz,landing=reflectX(q.x+q.vx*t),bricks=r.bricks.filter(b=>!b.dead),target=bricks.sort((a,b)=>b.z-a.z||Math.abs(a.x-landing)-Math.abs(b.x-landing))[0],off=target?Math.atan2(target.x-landing,PADDLE_Z-target.z)/1.06:0;let desired=landing-off*p.r;return{target:{x:desired}}}
for(let i=0;i<ORIGINAL_COUNT;i++)test("board "+(i+1)+" all bricks broken by natural ball physics",()=>{let r=new Run(i),j=0;while(r.status!=="won"&&j++<50000){if(r.status==="lost"){if(!r.continueRun())break}if(r.power&&!r.p.golden&&r.balls.some(b=>!b.serve&&b.vz<0&&b.z<2.5)&&r.time-r.lastHit>.6)r.boost();r.step(1/60,pilot(r))}assert.equal(r.status,"won",JSON.stringify({i,c:r.collected,g:r.level.goal,time:r.time,stage:r.continues}));assert.equal(r.collected,r.level.goal)});
test("durable brick takes two hits",()=>{let r=new Run(0),b=r.bricks[0],q=r.balls[0];b.hp=2;b.maxHp=2;r.hitBrick(q,b);assert.equal(b.hp,1);assert(!b.dead);b.cool=0;r.hitBrick(q,b);assert(b.dead)});
test("power drop multiball and widen",()=>{let r=new Run(0);r.launch();r.pickup({type:"multi"});assert.equal(r.balls.length,3);r.pickup({type:"wide"});assert(r.wide>0)});
test("reward preserves brick progress",()=>{let r=new Run(0);r.collected=4;r.status="lost";assert(r.continueRun());assert.equal(r.collected,4)});

// These late boards are genuine physics clears, not removal of simulated bricks.
for(const i of [...Array.from({length:80},(_,i)=>30+i),120,200,500,1000,100000,1000000,Number.MAX_SAFE_INTEGER-1])test("endless board "+(i+1)+" natural clear without revival",()=>{
 const r=new Run(i);let j=0;
 while(r.status==="play"&&j++<85000){
  if(r.power&&!r.p.golden&&r.balls.some(b=>!b.serve&&b.vz<0&&b.z<2.5)&&r.time-r.lastHit>.6)r.boost();
  r.step(1/60,pilot(r));
 }
 assert.equal(r.status,"won",JSON.stringify({i,c:r.collected,g:r.level.goal,time:r.time,hearts:r.p.hearts}));
 assert.equal(r.collected,r.level.goal);assert.equal(r.continues,0);
});
