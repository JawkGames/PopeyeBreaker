import {LOOKS,SKILLS,SKILL_ADS,CHEST,adsFor} from "./config.js";
import {today} from "./save.js";
const item=(t,i)=>LOOKS[t]?.[i],key=(t,i)=>t+"-"+i;
export const isOwned=(s,t,i)=>item(t,i)&&(!item(t,i).cost||!!s.owned[key(t,i)]);
export function equip(s,t,i){if(!isOwned(s,t,i))return false;s.look[t]=i;return true}
function own(s,t,i){s.owned[key(t,i)]=true;delete s.watches[key(t,i)]}
export function buyItem(s,t,i){const o=item(t,i);if(!o||isOwned(s,t,i)||!(o.cost>0)||s.coins<o.cost)return false;s.coins-=o.cost;own(s,t,i);return true}
export function itemWatch(s,t,i,earned){const o=item(t,i);if(!earned||!o||isOwned(s,t,i))return null;let k=key(t,i),n=(s.watches[k]||0)+1,need=adsFor(o.cost);if(n>=need)own(s,t,i);else s.watches[k]=n;return {unlocked:isOwned(s,t,i),n:Math.min(n,need),need}}
const skillLevel=(s,o)=>s.skills[o.id]||0;
function upgrade(s,o){s.skills[o.id]=skillLevel(s,o)+1;delete s.skillAds[o.id]}
export function buySkill(s,i){const o=SKILLS[i];if(!o)return false;const cost=o.cost[skillLevel(s,o)];if(!cost||s.coins<cost)return false;s.coins-=cost;upgrade(s,o);return true}
export function skillWatch(s,i,earned){const o=SKILLS[i];if(!earned||!o||skillLevel(s,o)>=o.cost.length)return null;
  const n=(s.skillAds[o.id]||0)+1;if(n>=SKILL_ADS)upgrade(s,o);else s.skillAds[o.id]=n;return {upgraded:n>=SKILL_ADS,n:Math.min(n,SKILL_ADS),need:SKILL_ADS};
}
export function chestDay(s,date=today()){if(s.chest.day!==date)s.chest={day:date,free:false,spins:0};return s.chest}
const lockedItems=s=>{const out=[];LOOKS.forEach((list,t)=>list.forEach((it,i)=>{if(it.cost&&!isOwned(s,t,i))out.push([t,i])}));return out};
const openSkills=s=>SKILLS.map((_,i)=>i).filter(i=>skillLevel(s,SKILLS[i])<SKILLS[i].cost.length);
export function chestOdds(s){const item=lockedItems(s).length?7:0,progress=item?25:0,skill=openSkills(s).length?13:0;return {coins:100-item-progress-skill,item,progress,skill}}
// Guaranteed prize, no money spent and no penalty for declining a video.
export function openChest(s,kind,earned=false,R=Math.random,date=today()){
  const c=chestDay(s,date);
  if(kind==="free"){if(c.free)return null;c.free=true}
  else if(kind==="ad"){if(!earned||c.spins>=CHEST.adSpins)return null;c.spins++}
  else return null;
  const locked=lockedItems(s),skills=openSkills(s);
  const r=R(),pick=a=>a[Math.min(a.length-1,Math.floor(R()*a.length))];
  if(r<.07&&locked.length){const [t,i]=pick(locked);own(s,t,i);return {type:"item",t,i}}
  if(r>=.07&&r<.32&&locked.length){const [t,i]=pick(locked),q=itemWatch(s,t,i,true);return {type:q.unlocked?"item":"itemProgress",t,i}}
  if(r>=.32&&r<.45&&skills.length){const i=pick(skills),q=skillWatch(s,i,true);return {type:q.upgraded?"skill":"skillProgress",i}}
  const n=Math.round(pick([40,60,60,80,100,150,250])*(1+Math.min(3,s.open/40)));s.coins=Math.min(Number.MAX_SAFE_INTEGER,s.coins+n);return {type:"coins",n};
}
