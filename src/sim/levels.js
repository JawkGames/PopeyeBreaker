// The original 30 boards retain exactly their brick positions, dimensions and hit counts.
// Post-campaign boards are seeded by their absolute zero-based index, not by a finite list.
import {POWERS} from "../config.js";
export const WORLDS=[
  {en:"Sunny Dock",tr:"Güneşli Liman",floor:0xaedcf3,deck:0xd5a067,deck2:0xf4c883,frame:0x307fbc,accent:0xffcb43,sky:0x8ddcff,sea:0x1899c3,leaf:0x55af45,kind:"wood",colors:[0xef5949,0x3499ec,0xf8bb32,0x64cc67,0xb76dde]},
  {en:"Sunset Cove",tr:"Gün Batımı Koyu",floor:0xf4cfac,deck:0xd99b60,deck2:0xf5c67f,frame:0xb4695b,accent:0xffd463,sky:0xffbb8d,sea:0x3caab4,leaf:0x76bf51,kind:"wood",colors:[0xef654d,0xcc79de,0xfcb943,0x43b7d2,0x71cd7e]},
  {en:"Ice Hold",tr:"Buz Ambarı",floor:0xc7eafb,deck:0xbce1f7,deck2:0xeffcff,frame:0x4c8fc1,accent:0xbff5ff,sky:0xb9e5ff,sea:0x52b9df,leaf:0x85daa7,kind:"ice",colors:[0x54bbef,0x8fdbe8,0xf38a6c,0x6c91de,0xffca53]},
  {en:"Jungle Cargo",tr:"Orman Kargosu",floor:0x9ae3ac,deck:0xd8ad70,deck2:0xf2d38b,frame:0x48a887,accent:0xffd34e,sky:0x9be5d4,sea:0x35c5a6,leaf:0x4cae3e,kind:"jungle",colors:[0x6bc651,0xf5ac43,0xf46446,0x44bbd5,0xeedc65]},
  {en:"Ocean Bay",tr:"Okyanus Koyu",floor:0x96cde5,deck:0x83b7de,deck2:0xd0eaf5,frame:0x3b76be,accent:0xffd970,sky:0x8cb3ed,sea:0x307fc5,leaf:0x3fbd7e,kind:"wood",colors:[0x739fed,0xffc347,0x44bad5,0xba8ce7,0xf36b69]},
  {en:"Treasure Fleet",tr:"Hazine Filosu",floor:0xe1c786,deck:0xd39a56,deck2:0xf3ca7d,frame:0xa47d45,accent:0xffdf77,sky:0xa1c0f3,sea:0x258ca9,leaf:0x5abe66,kind:"wood",colors:[0xffcb40,0xf58b51,0x48c8b6,0xb28de0,0xf26e5f]}
];
export const ORIGINAL_COUNT=30,HALF_X=4.8,HALF_Z=7.4,PADDLE_Z=5.82,MAX_INDEX=Number.MAX_SAFE_INTEGER-1;
export const tier=i=>1-Math.exp(-Math.max(0,i-29)/90);
export const themeIndex=i=>Math.floor(i/5)%WORLDS.length;
export const validStage=i=>Number.isSafeInteger(i)&&i>=0&&i<=MAX_INDEX;
export const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
const seed=i=>(133+Math.imul(i|0,487)+Math.imul(Math.floor(i/4294967296),0x9e3779b1))|0;
function randomDrop(R){let n=R()*Object.values(POWERS).reduce((a,o)=>a+o.weight,0);for(const [k,o] of Object.entries(POWERS)){n-=o.weight;if(n<0)return k}return "wide"}
function legacy(i){
  let world=Math.floor(i/5),stage=i%5,boss=stage===4,theme=WORLDS[world],R=rng(133+i*487),rows=3+Math.floor(stage/2)+Math.floor(world/3),cols=7,bricks=[];
  for(let z=0;z<rows;z++)for(let x=0;x<cols;x++){
    let pattern=i%5;
    if(!boss&&((pattern===0&&z===0&&(x===0||x===6))||(pattern===1&&z%2===1&&x===3)||(pattern===2&&z===1&&(x===1||x===5))||(pattern===3&&z===0&&x%3===0)))continue;
    let hp=boss&&z===0?3:((world>1&&R()<.22||stage>1&&R()<.18)?2:1);
    let drop=R()<.23?["wide","multi","slow","life"][Math.floor(R()*4)]:null;
    bricks.push({id:bricks.length,x:(x-3)*1.30,z:-5.65+z*.89,w:1.19,h:.78,hp,maxHp:hp,color:theme.colors[(x+z+world)%5],drop,type:hp>1?"metal":"wood"});
  }
  // Same original geometry and the original drops. A small set of existing wooden
  // blocks gets extra optional power drops, without replacing previous obstacles.
  const extra=rng(seed(i)^0x1f72a);
  if(i>=1){
    for(const b of bricks)if(b.type==="wood"&&!b.drop&&extra()<.13)b.drop=randomDrop(extra);
    const one=bricks.find(b=>b.type==="wood"&&b.id===Math.floor(bricks.length/2));
    if(one&&i>=3&&i%3===0){one.type="barrel";one.drop=one.drop||"spinach"}
  }
  // A visible guaranteed reward in every original board, including stage 1.
  const chest=[...bricks].reverse().find(b=>b.type==="wood");
  if(chest){chest.type="chest";chest.drop=chest.drop||["wide","net","fire","anchor","spray"][i%5]}
  return {i,world,stage,theme,boss,bricks,goal:bricks.length,limit:210+world*22+stage*15,speed:7.1+world*.42+stage*.24,paddle:1.48-world*.047-stage*.027};
}
export function level(i){
  if(!validStage(i))throw RangeError("stage");
  if(i<ORIGINAL_COUNT)return legacy(i);
  const world=themeIndex(i),stage=i%5,boss=stage===4,theme=WORLDS[world],R=rng(seed(i)),d=tier(i),pattern=Math.floor(R()*7),rows=4+Math.floor(d*2.5)+(boss?1:0),cols=7,bricks=[];
  for(let z=0;z<rows;z++)for(let x=0;x<cols;x++){
    // Every obstacle remains breakable and the lowest row remains approachable.
    let skip=z!==rows-1&&(pattern===0&&z===0&&(x===0||x===6)||pattern===1&&z%2===1&&x===3||pattern===2&&(z+x)%4===0||pattern===3&&Math.abs(x-3)>z+1||pattern===4&&z>0&&((x===1||x===5)&&z%3===1)||pattern===5&&z%2===0&&(x===0||x===6)||pattern===6&&z>1&&z<rows-1&&x===3);
    if(skip)continue;
    const hp=boss&&z===0?3:R()<.18+.35*d?2:1;
    const roll=R(),type=hp===1&&roll<.08?"barrel":hp===1&&roll<.12?"chest":hp>1?"metal":"wood";
    const drop=type==="chest"||R()<.23+.035*d?randomDrop(R):null;
    bricks.push({id:bricks.length,x:(x-3)*1.30,z:-5.65+z*.89,w:1.19,h:.78,hp,maxHp:hp,color:theme.colors[(x+z+world+stage)%5],drop,type});
  }
  if(!bricks.some(b=>b.type==="chest")){
    const b=bricks[bricks.length-1];b.type="chest";b.drop=randomDrop(R);b.hp=b.maxHp=1;
  }
  const hpSum=bricks.reduce((n,b)=>n+b.hp,0);
  return {i,world,stage,theme,boss,bricks,goal:bricks.length,limit:Math.round(285+hpSum*4.4+d*28),speed:10.16+d*1.34,paddle:1.137-d*.117};
}
