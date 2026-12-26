import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {level,ORIGINAL_COUNT,validStage,MAX_INDEX,HALF_X,HALF_Z,PADDLE_Z,tier} from "../src/sim/levels.js";
import {Run} from "../src/sim/game.js";
import {makeSave} from "../src/save.js";
import {isOwned,equip,itemWatch,buyItem,buySkill,skillWatch,openChest,chestOdds} from "../src/economy.js";
import {LOOKS,SUITS,SKILLS,CHEST,POWERS,adsFor} from "../src/config.js";
import {L,LANGS} from "../src/i18n.js";

test("original 30 board geometry and hit counts match the previous commit byte-for-byte",()=>{
 const data=Array.from({length:ORIGINAL_COUNT},(_,i)=>level(i).bricks.map(b=>[b.x,b.z,b.w,b.h,b.hp,b.maxHp]));
 assert.equal(createHash("sha256").update(JSON.stringify(data)).digest("hex"),"ca8028a191325751fa0ce3425a49310f1dd39ec8cbce9c4164a8524e0ca3faab");
});
test("deterministic unbounded, bounded-difficulty and valid uncloistered board data",()=>{
 for(const i of [30,31,35,60,101,250,1e4,1e6,MAX_INDEX]){
  const a=level(i);assert.deepEqual(a,level(i));assert.equal(a.goal,a.bricks.length);assert(a.bricks.length>=14);
  for(const b of a.bricks){assert(b.hp>=1&&b.hp<=3);assert(Math.abs(b.x)+b.w/2<HALF_X);assert(b.z-b.h/2>-HALF_Z&&b.z+b.h/2<PADDLE_Z-2);assert(!b.drop||POWERS[b.drop]);assert(Number.isFinite(a.limit));}
 }
 assert(tier(30)<tier(200));assert(level(200).speed>level(30).speed);assert(level(200).paddle<level(30).paddle);
 assert(validStage(MAX_INDEX));assert(!validStage(MAX_INDEX+1));assert.throws(()=>level(-1),RangeError);
});
test("new permanent skills change actual simulation",()=>{
 const r=new Run(31,{hearts:5,power:4,magnet:3,paddle:3,time:45,shield:1});assert.equal(r.p.hearts,5);assert.equal(r.power,4);assert.equal(r.remaining,r.level.limit+45);assert(r.net>0);
 r.step(1/60,{});assert(r.p.r>r.level.paddle);
 r.drops.push({id:999,x:r.p.x+2,z:PADDLE_Z-1.9,type:"wide"});const x=r.drops[0].x;
 r.step(1/60,{});assert(r.drops[0].x<x);
});
test("anchor catches a served ball and permits another launch",()=>{
 const r=new Run(0),q=r.balls[0];r.launch();r.pickup({type:"anchor"});q.x=r.p.x;q.z=PADDLE_Z-.30;q.vx=0;q.vz=8;r.step(1/60,{});
 assert(q.serve);assert.equal(r.anchor,0);assert(r.launch());assert(!q.serve);
});
test("one net saves a drain without spending a life",()=>{
 const r=new Run(0),q=r.balls[0];r.launch();r.pickup({type:"net"});q.x=0;q.z=HALF_Z+.17;q.vx=0;q.vz=8;r.step(1/60,{});
 assert(q.serve);assert.equal(r.net,0);assert.equal(r.p.hearts,3);
 r.launch();q.z=HALF_Z+.17;q.vx=0;q.vz=8;r.step(1/60,{});assert.equal(r.p.hearts,2);
});
test("fireball pierces a crate and sea spray deals real damage",()=>{
 const r=new Run(0),q=r.balls[0],b=r.bricks[r.bricks.length-1];
 r.launch();r.pickup({type:"fire"});q.x=b.x;q.z=b.z+b.h/2+q.r+.025;q.vx=0;q.vz=-8;r.step(1/60,{});
 assert(b.dead);assert(q.vz<0);
 const target=r.bricks.find(b=>!b.dead&&b.hp===1);r.shots.push({id:9900,x:target.x,z:target.z+target.h/2+.14});r.step(1/60,{});
 assert(target.dead);assert(!r.shots.some(a=>a.id===9900));
});
test("barrels cause adjacent damage, treasure and spinach rewards are real",()=>{
 let r;for(let i=30;i<50;i++){r=new Run(i);if(r.bricks.some(b=>b.type==="barrel"&&r.bricks.some(n=>n.id!==b.id&&Math.abs(n.x-b.x)<1.4&&Math.abs(n.z-b.z)<1.04)))break}
 const barrel=r.bricks.find(b=>b.type==="barrel"&&r.bricks.some(n=>n.id!==b.id&&Math.abs(n.x-b.x)<1.4&&Math.abs(n.z-b.z)<1.04));
 const near=r.bricks.find(n=>n.id!==barrel.id&&Math.abs(n.x-barrel.x)<1.4&&Math.abs(n.z-barrel.z)<1.04),before=near.hp;
 r.damageBrick(barrel,barrel.hp);assert(barrel.dead);assert(near.hp<before);assert(r.events.some(e=>e.name==="blast"));
 const start=r.power;r.pickup({type:"spinach"});assert.equal(r.power,start+1);
});
test("legacy wardrobe, hearts, coins, stars, and completed stage 30 migrate without loss",()=>{
 const s=makeSave({open:29,stars:{29:3,5:2},score:{29:2000},coins:7777,skin:"engineer",owned:["sailor","keeper","engineer"],hearts:2,audio:1,language:"tr",tutorial:true});
 assert.equal(s.open,30);assert.equal(s.best,30);assert.equal(s.coins,7777);assert.equal(s.stars[29],3);assert.equal(s.score[29],2000);assert.equal(s.skills.heart,2);assert.equal(s.audio,1);assert.equal(s.language,"tr");
 assert.equal(SUITS[s.look[0]].id,"engineer");assert(isOwned(s,0,SUITS.findIndex(o=>o.id==="keeper")));
});
test("only earned ad rewards progress locked cosmetics and skills",()=>{
 const s=makeSave({coins:500});const k=SUITS.findIndex(o=>o.id==="midnight");
 assert(!isOwned(s,0,k));assert.equal(itemWatch(s,0,k,false),null);assert(!equip(s,0,k));assert(!buyItem(s,0,k));
 for(let j=0;j<adsFor(SUITS[k].cost)-1;j++){const p=itemWatch(s,0,k,true);assert(!p.unlocked)}
 const p=itemWatch(s,0,k,true);assert(p.unlocked);assert(equip(s,0,k));assert.equal(s.coins,500);
 assert.equal(skillWatch(s,0,false),null);for(let j=0;j<3;j++)skillWatch(s,0,true);assert.equal(s.skills.heart,1);assert.equal(s.coins,500);
 assert(buySkill(s,1));assert.equal(s.skills.magnet,1);assert.equal(s.coins,300);
 assert(buyItem(s,1,1));assert.equal(s.coins,165);assert(equip(s,1,1));
});
test("daily free chest, earned-only ad chest cap, persisted reset and accurate odds",()=>{
 const s=makeSave({}),day="2027-01-02",next="2027-01-03",R=()=>.99;
 assert.deepEqual(chestOdds(s),{coins:55,item:7,progress:25,skill:13});
 assert(openChest(s,"free",false,R,day));assert.equal(openChest(s,"free",false,R,day),null);
 const before=s.coins;assert.equal(openChest(s,"ad",false,R,day),null);assert.equal(s.coins,before);
 for(let j=0;j<CHEST.adSpins;j++)assert(openChest(s,"ad",true,R,day));
 assert.equal(openChest(s,"ad",true,R,day),null);const migrated=makeSave(JSON.parse(JSON.stringify(s)));assert.equal(openChest(migrated,"ad",true,R,day),null);
 assert(openChest(migrated,"free",false,R,next));assert.equal(migrated.chest.spins,0);
 LOOKS.forEach((list,t)=>list.forEach((_,i)=>migrated.owned[t+"-"+i]=true));SKILLS.forEach(q=>migrated.skills[q.id]=q.cost.length);
 assert.deepEqual(chestOdds(migrated),{coins:100,item:0,progress:0,skill:0});
});
test("16 language choices contain game-specific descriptions, powers and worlds",()=>{
 assert.equal(LANGS.length,16);
 for(const [c] of LANGS){const o=L[c];assert(o&&o.tips.length===5);assert.equal(o.worlds.length,6);assert.equal(o.sk.length,SKILLS.length);assert.equal(o.sd.length,SKILLS.length);for(const k of Object.keys(POWERS))assert(o.powers[k]);assert(o.language&&o.launch&&o.watch)}
});
