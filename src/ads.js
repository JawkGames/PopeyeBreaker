import {Capacitor} from "@capacitor/core";
import {AdMob,InterstitialAdPluginEvents as I,RewardAdPluginEvents as R,RewardInterstitialAdPluginEvents as RI} from "@capacitor-community/admob";
import {ADS,AD_RULES} from "./config.js";
import {audioDuck} from "./audio.js";
// Separate app IDs remain exactly as configured for Android/iOS. Web ads are only a labelled simulation.
const native=Capacitor.isNativePlatform(),platform=Capacitor.getPlatform(),ids=ADS[platform],test=new URLSearchParams(location.search).has("testads");
const types={
 rewarded:{prepare:"prepareRewardVideoAd",show:"showRewardVideoAd",dismiss:R.Dismissed,fail:R.FailedToShow,reward:R.Rewarded},
 rewardedInterstitial:{prepare:"prepareRewardInterstitialAd",show:"showRewardInterstitialAd",dismiss:RI.Dismissed,fail:RI.FailedToShow,reward:RI.Rewarded},
 interstitial:{prepare:"prepareInterstitial",show:"showInterstitial",dismiss:I.Dismissed,fail:I.FailedToShow}
};
const state=Object.fromEntries(Object.keys(types).map(k=>[k,{ready:false,loading:false,retry:0,timer:null}]));
let initialized=false,initPromise=null,eventsBound=false,consentAllowed=false,privacyRequired=false,pending=null,lastShown=performance.now(),lastReward=-Infinity;
const live=()=>native&&!!ids?.app;
function clearRetry(s){if(s.timer!==null)clearTimeout(s.timer);s.timer=null}
async function load(kind){
 const s=state[kind],t=types[kind];if(!s||!initialized||!consentAllowed||!ids?.[kind]||s.ready||s.loading||s.timer!==null||pending?.kind===kind)return;
 s.loading=true;
 try{
   await AdMob[t.prepare]({adId:ids[kind],isTesting:test,npa:true});s.ready=consentAllowed;s.retry=0;
 }catch{
   s.ready=false;s.retry=Math.min(300000,s.retry?s.retry*2:30000);
   if(consentAllowed)s.timer=setTimeout(()=>{s.timer=null;load(kind)},s.retry);
 }finally{s.loading=false}
}
function finish(kind,failed=false){
 if(!pending||pending.kind!==kind)return;
 const p=pending;pending=null;clearTimeout(p.timer);audioDuck(false);
 const earned=!failed&&(kind==="interstitial"||p.earned===true);lastShown=performance.now();if(kind!=="interstitial")lastReward=lastShown;
 try{p.cb(earned)}finally{load(kind)}
}
async function bindEvents(){
 if(eventsBound)return;
 for(const [k,t] of Object.entries(types)){
  await AdMob.addListener(t.dismiss,()=>finish(k));
  await AdMob.addListener(t.fail,()=>finish(k,true));
  if(t.reward)await AdMob.addListener(t.reward,()=>{if(pending?.kind===k)pending.earned=true});
 }
 eventsBound=true;
}
async function updateConsent(showIfRequired){
 const c=await AdMob.requestConsentInfo();let info=c;
 if(showIfRequired&&c?.isConsentFormAvailable&&c?.status==="REQUIRED")info=await AdMob.showConsentForm();
 privacyRequired=(info?.privacyOptionsRequirementStatus??c?.privacyOptionsRequirementStatus)==="REQUIRED";
 consentAllowed=info?.canRequestAds===true;
 if(!consentAllowed)for(const s of Object.values(state)){s.ready=false;clearRetry(s)}
 return consentAllowed;
}
export function initAds(){
 if(!live())return Promise.resolve();
 if(initPromise)return initPromise;
 initPromise=(async()=>{try{
   if(!(await updateConsent(true)))return;
   if(!initialized){await AdMob.initialize({initializeForTesting:test});await bindEvents();initialized=true}
   for(const k of Object.keys(types))load(k);
 }catch{consentAllowed=false}finally{initPromise=null}})();
 return initPromise;
}
export const privacyAvailable=()=>live();
export async function privacy(){
 if(!live()||pending)return false;
 audioDuck(true);
 try{
   await AdMob.showPrivacyOptionsForm();await updateConsent(false);
   if(consentAllowed){if(!initialized){await AdMob.initialize({initializeForTesting:test});await bindEvents();initialized=true}for(const k of Object.keys(types))load(k)}
   return true;
 }catch{return false}finally{audioDuck(false)}
}
export const available=kind=>!!types[kind]&&(!native||Boolean(consentAllowed&&state[kind]?.ready));
export const busy=()=>!!pending;
export function show(kind,cb){
 if(!types[kind]||pending)return cb(false);
 if(!available(kind)){load(kind);return cb(false)}
 pending={kind,cb,earned:false,timer:null};audioDuck(true);
 if(!native){
   const a=document.createElement("div");a.id="ad-overlay";
   a.innerHTML='<div><small>WEB TEST • NO REAL AD</small><h2>'+(kind==="interstitial"?"Interstitial":"Rewarded video")+'</h2><div class="ad-progress"></div><button id="ad-close">Cancel</button></div>';
   document.body.append(a);let done=false;
   const close=ok=>{if(done)return;done=true;clearTimeout(t);a.remove();if(pending?.kind===kind)pending.earned=ok;finish(kind,!ok)};
   const t=setTimeout(()=>close(true),1300);document.getElementById("ad-close").onclick=()=>close(false);return;
 }
 state[kind].ready=false;
 // No reward on dismissal, SDK timeout or failure unless the actual reward event arrived.
 pending.timer=setTimeout(()=>finish(kind,true),150000);
 try{Promise.resolve(AdMob[types[kind].show]({adId:ids[kind]})).catch(()=>finish(kind,true))}
 catch{finish(kind,true)}
}
export function between(cleared,cb){
 const now=performance.now();if(cleared<AD_RULES.freeStages||now-lastShown<AD_RULES.gap*1000||now-lastReward<AD_RULES.quiet*1000||!available("interstitial"))return cb();
 show("interstitial",()=>cb());
}
