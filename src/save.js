import {SUITS,LOOKS,SKILLS,SKILL_ADS,adsFor,CHEST} from "./config.js";
import {MAX_INDEX} from "./sim/levels.js";
const KEY="popeye-breaker-save-v1";
const cleanNumber=(v,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isFinite(v)?Math.max(a,Math.min(b,Math.floor(v))):a;
export const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const record=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
export function makeSave(raw){
  const x=record(raw),s={open:0,stars:{},score:{},coins:0,audio:0,language:"en",tutorial:false,best:0,look:[0,0,0,0],owned:{},watches:{},skills:{},skillAds:{},chest:{day:"",free:false,spins:0},...x};
  s.open=cleanNumber(s.open,0,MAX_INDEX);s.best=Math.max(s.open,cleanNumber(s.best,0,MAX_INDEX));s.coins=cleanNumber(s.coins);s.stars=Object.fromEntries(Object.entries(record(s.stars)).filter(([k])=>/^(0|[1-9]\d*)$/.test(k)&&Number.isSafeInteger(+k)&&+k<=MAX_INDEX).map(([k,n])=>[k,cleanNumber(n,0,3)]));
  s.score=Object.fromEntries(Object.entries(record(s.score)).filter(([k])=>/^(0|[1-9]\d*)$/.test(k)&&Number.isSafeInteger(+k)&&+k<=MAX_INDEX).map(([k,n])=>[k,cleanNumber(n)]));
  s.skills={...record(s.skills)};s.skillAds={...record(s.skillAds)};s.watches={...record(s.watches)};
  s.look=Array.isArray(s.look)?[...s.look]:[0,0,0,0];
  // Preserve every old outfit ID, wearer and heart upgrade from the v1.0.1 format.
  if(typeof s.skin==="string"){const i=SUITS.findIndex(q=>q.id===s.skin);if(i>=0)s.look=[i,0,0,0];delete s.skin}
  if(Array.isArray(s.owned)){const old=s.owned;s.owned={};for(const id of old){const i=SUITS.findIndex(q=>q.id===id);if(i>0)s.owned["0-"+i]=true}}
  else s.owned={...record(s.owned)};
  if(s.hearts){s.skills.heart=Math.max(s.skills.heart||0,s.hearts);delete s.hearts}
  s.look=LOOKS.map((list,t)=>{const i=cleanNumber(s.look[t],0,list.length-1);return !list[i].cost||s.owned[t+"-"+i]?i:0});
  for(const [t,list] of LOOKS.entries())for(const [i,it] of list.entries())if(it.cost)s.watches[t+"-"+i]=cleanNumber(s.watches[t+"-"+i],0,adsFor(it.cost)-1);
  for(const q of SKILLS){s.skills[q.id]=cleanNumber(s.skills[q.id],0,q.cost.length);s.skillAds[q.id]=cleanNumber(s.skillAds[q.id],0,SKILL_ADS-1)}
  s.audio=cleanNumber(s.audio,0,2);
  const c=record(s.chest);s.chest={day:typeof c.day==="string"?c.day:"",free:!!c.free,spins:cleanNumber(c.spins,0,CHEST.adSpins)};
  if(typeof s.daily==="string"&&s.daily===today()&&s.chest.day!==today())s.chest={day:today(),free:true,spins:0};
  delete s.daily;
  // A player who cleared the prior campaign can go straight to the next board.
  if(s.open===29&&s.stars[29]>0)s.open=30;
  s.best=Math.max(s.open,s.best);
  return s;
}
let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY)||"null")}catch{}
export const FRESH=!raw,SAVE=makeSave(raw);
export function save(){try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch{}}
export const skill=id=>SAVE.skills[id]||0;
export function win(idx,score,stars,cargo){
  SAVE.stars[idx]=Math.max(SAVE.stars[idx]||0,cleanNumber(stars,0,3));SAVE.score[idx]=Math.max(SAVE.score[idx]||0,cleanNumber(score));
  SAVE.open=Math.min(MAX_INDEX,Math.max(SAVE.open,idx+1));SAVE.best=Math.max(SAVE.best,SAVE.open);SAVE.coins=cleanNumber(SAVE.coins+cleanNumber(cargo));save();
}
