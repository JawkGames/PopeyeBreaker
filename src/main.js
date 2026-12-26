import {initUI,loadingStep,loadingDone} from "./jawk-ui.js";
import {VERSION,SUITS,TABS,LOOKS,adsFor,SKILLS,SKILL_ADS,CHEST,POWERS} from "./config.js";
import {WORLDS,validStage,themeIndex,MAX_INDEX} from "./sim/levels.js";
import {Run,reflectX} from "./sim/game.js";
import {BreakerView} from "./view/breaker.js";
import {loadModels} from "./view/models.js";
import {SAVE,save,win,FRESH,skill} from "./save.js";
import {isOwned,equip,buyItem,itemWatch,buySkill,skillWatch,chestDay,openChest,chestOdds} from "./economy.js";
import {L,LANGS,RTL,deviceLanguage} from "./i18n.js";
import {audioStart,audioMode,cue} from "./audio.js";
import * as ads from "./ads.js";

if(FRESH)SAVE.language=deviceLanguage();
if(!L[SAVE.language])SAVE.language="en";
document.documentElement.lang=SAVE.language;
audioMode(SAVE.audio);initUI();
const $=id=>document.getElementById(id),screen=$("screen"),hud=$("hud"),controls=$("controls"),hint=$("hint");
let view,run,state="load",currentIndex=0,awarded=false,doubled=false,record=false,toastUntil=0,last=performance.now(),acc=0,frozen=false;
let shop={tab:0,tryOn:[...SAVE.look]},chestPrize=null,spinachAd=false,timeAd=false,stagePage=0,languageBack="home",helpBack="home";
const down=new Set(),held=new Map();let dragTarget=null,dragId=null;
const lang=()=>L[SAVE.language]||L.en,tx=k=>lang()[k]??L.en[k]??k,lst=(k,i)=>(lang()[k]||L.en[k])[i];
const fmt=n=>Number(n).toLocaleString(SAVE.language),short=n=>n<1000000?fmt(n):new Intl.NumberFormat(SAVE.language,{notation:"compact",maximumFractionDigits:1}).format(n);
const P={
 play:"M7 4L20 12 7 20Z",pause:"M7 4V20M17 4V20",home:"M2 11L12 3 22 11M5 10V21H10V15H14V21H19V10",
 shop:"M8 4L3 6 1 11 6 13 7 11V21H17V11L18 13 23 11 21 6 16 4Q12 11 8 4Z",
 gift:"M3 8H21V12H3ZM5 12V21H19V12M12 8V21M12 8C1 8 6 -3 12 8C18 -3 23 8 12 8",
 lang:"M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2",
 x:"M5 5L19 19M19 5L5 19",ad:"M2 5H22V19H2ZM10 9L15 12 10 15Z",check:"M3 12L9 18 21 5",
 retry:"M4 10A8.6 8.6 0 1 1 6 18M4 4V10H10",loud:"M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15M19 5Q26 12 19 19",
 fx:"M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15",mute:"M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15",
 medal:"M6 3H18V8Q18 15 12 15T6 8ZM6 5H2Q2 12 8 12M18 5H22Q22 12 16 12M12 15V20M7 21H17",
 bolt:"M13 2L4 14H11L10 22 20 9H13Z",help:"M9 9Q9 5 12 5T15 9Q15 11 12 12V15M12 19V19.5",
 next:"M5 12H19M13 6L19 12 13 18",prev:"M19 12H5M11 6L5 12 11 18"
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'" stroke-width="'+(n==="pause"?5:2.55)+'" fill="'+(n==="play"?"currentColor":"none")+'"/></svg>';
const COIN='<b class="coin" aria-hidden="true">★</b>',money=(n,compact=false)=>'<span class="money">'+COIN+' '+(compact?short(n):fmt(n))+'</span>';
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const btn=(act,html,css="",title="",disabled=false)=>'<button type="button" class="'+css+'" data-action="'+act+'"'+(title?' aria-label="'+esc(title)+'" title="'+esc(title)+'"':'')+(disabled?' disabled':'')+'>'+html+'</button>';
const round=(act,n,title,css="",disabled=false)=>btn(act,icon(n),"round "+css,title,disabled);
const adBtn=(act,label,css="blue",disabled=false)=>btn(act,icon("ad")+'<span>'+label+'</span>',css+" reward",tx("watch"),disabled);
const closeBtn=act=>round(act,"x",tx("back"),"red close");
const panel=(title,body,cls="",back="home")=>'<section class="modal"><div class="panel '+cls+'"><header>'+title+'</header>'+closeBtn(back)+body+'</div></section>';
const starsTxt=n=>"★".repeat(Math.min(3,n||0))+"☆".repeat(3-Math.min(3,n||0));
const totalStars=()=>Object.values(SAVE.stars).reduce((sum,a)=>sum+Math.max(0,Math.min(3,Number(a)||0)),0);
const speakerInner=()=>icon(["loud","fx","mute"][SAVE.audio])+(SAVE.audio===1?'<small class="effects-tag">FX</small>':"");
const speaker=()=>btn("audio",speakerInner(),"round",lst("sound",SAVE.audio));
const topbar=(left="",wallet=SAVE.coins)=>'<div class="bar topbar"><div>'+left+'</div><div class="wallet">'+money(wallet,true)+'</div></div>';
const toast=t=>{$("toast").textContent=t;$("toast").classList.add("on");toastUntil=performance.now()+1950};
const worldName=i=>lst("worlds",themeIndex(i));
function resetInput(){
 down.clear();held.clear();dragTarget=null;dragId=null;
 controls.querySelectorAll(".pressed").forEach(b=>b.classList.remove("pressed"));
}
function setState(s,html="",show=["home","shop","skills","chest","stages","language","help","error"].includes(s),lift=0){
 state=s;const play=s==="playing";
 screen.hidden=play;hud.hidden=!play;controls.hidden=!play;hint.hidden=!play;
 document.body.dataset.mode=s;screen.dir=RTL.has(SAVE.language)?"rtl":"ltr";screen.innerHTML=html;
 view?.setMode(show?"show":"play",lift);
 resetInput();acc=0;hudStamp="";
}
function stageRun(i){
 return new Run(i,{hearts:3+skill("heart"),power:2+skill("spinach"),magnet:skill("magnet"),paddle:skill("paddle"),time:15*skill("time"),shield:skill("shield")});
}
function menuScene(){
 if(!run||run.index!==SAVE.open||run.time>0){run=stageRun(SAVE.open);view.build(run)}
 view.equip(SAVE.look);
}
function home(){
 menuScene();const dot=!chestDay(SAVE).free?'<b class="dot"></b>':'';
 setState("home",topbar(speaker())+'<h1 id="title" dir="ltr"><span class="t1">POPEYE</span><span class="t2">BREAKER</span><small>HARBOR BREAKER</small></h1><div id="dock">'+
 btn("stages",icon("medal")+' '+tx("stage")+' '+short(SAVE.open+1)+'<i></i>★ '+short(totalStars()),"medal")+
 btn("play",icon("play")+tx("play"),"green play")+
 '<nav>'+btn("wardrobe",icon("shop")+'<span>'+tx("wardrobe")+'</span>',"navbtn")+btn("skills",icon("bolt")+'<span>'+tx("skills")+'</span>',"navbtn")+
 btn("chest",icon("gift")+'<span>'+tx("chest")+'</span>'+dot,"navbtn gold"+(dot?" glow":""))+round("language","lang",tx("language"))+'</nav><small class="ver">v'+VERSION+'</small></div>',true,-.48);
}
const PAGE=30;
function stages(page=Math.floor(SAVE.open/PAGE)){
 menuScene();const maxPage=Math.floor(SAVE.open/PAGE);
 stagePage=Math.max(0,Math.min(maxPage,Number.isSafeInteger(page)?page:maxPage));
 const first=stagePage*PAGE,end=Math.min(MAX_INDEX,first+PAGE-1);
 let h='<div class="page" dir="ltr">'+round("page:"+(stagePage-1),"prev",tx("back"),"",stagePage===0)+'<small>'+fmt(first+1)+' – '+fmt(end+1)+'</small>'+round("page:"+(stagePage+1),"next",tx("next"),"",stagePage>=maxPage)+'</div><div class="levels" dir="ltr">';
 for(let i=first;i<=end;i++){
  if(i%5===0)h+='<div class="section-label">'+worldName(i)+'</div>';
  const locked=i>SAVE.open,cls="lvl"+(i%5===4?" boss":"")+(i===SAVE.open?" gold":"");
  h+=btn("stage:"+i,short(i+1)+(i%5===4?" ⚓":"")+'<small>'+starsTxt(SAVE.stars[i])+'</small>',cls,tx("stage")+" "+fmt(i+1),locked);
 }
 setState("stages",topbar()+panel(tx("stages"),h+'</div>',"levelsp"));
}
function tile(tab,i){
 const item=LOOKS[tab][i],cost=item.cost||0,owned=isOwned(SAVE,tab,i),active=shop.tryOn[tab]===i;
 const fill=tab===0?"linear-gradient(135deg,"+item.c[0]+" 52%,"+item.c[1]+" 53%)":tab===1?item.c||SUITS[shop.tryOn[0]].c[0]:tab===2?"radial-gradient(circle at 35% 25%,"+item.c[2]+","+item.c[0]+" 65%)":item.c.length?"linear-gradient(135deg,"+item.c.join(",")+")":"#245381";
 const badge=owned?icon("check"):cost<0?icon("ad"):COIN,label=tab===0?["⚓","♛","☀","☂","⛅","⚙","✦","☾","★","♔"][i]||"":tab===3&&!i?"—":i?"":"↺";
 return btn("pick:"+i,'<b style="background:'+fill+'">'+label+'</b><small>'+badge+'</small>',"item"+(active?" active":""),tx(TABS[tab])+" "+(i+1)+(owned?" · "+tx("equipped"):""));
}
function wardrobe(){
 menuScene();const t=shop.tab,i=shop.tryOn[t],item=LOOKS[t][i],cost=item.cost||0,k=t+"-"+i,owned=isOwned(SAVE,t,i),wearing=SAVE.look[t]===i,need=adsFor(cost),have=SAVE.watches[k]||0;
 const acts=wearing?btn("none",icon("check")+tx("using"),"worn","",true):owned?btn("wear",tx("wear"),"green"):(cost>0?btn("buy",tx("buy")+' '+money(cost),"gold"+(SAVE.coins<cost?" poor":""),"",SAVE.coins<cost):"")+adBtn("adItem",tx("watch")+' · '+have+'/'+need);
 view.equip(shop.tryOn);
 setState("shop",'<div class="shopbar topbar">'+money(SAVE.coins,true)+closeBtn("shopClose")+'</div><section class="locker"><nav>'+TABS.map((k,j)=>btn("tab:"+j,tx(k),t===j?"gold":"")).join("")+'</nav><div class="tiles" dir="ltr">'+LOOKS[t].map((_,j)=>tile(t,j)).join("")+'</div><div class="purchase">'+acts+'</div></section>',true,-.92);
}
function skills(){
 menuScene();const rows=SKILLS.map((s,i)=>{
  const lv=skill(s.id),max=s.cost.length,cost=s.cost[lv],have=SAVE.skillAds[s.id]||0;
  const pips='<span class="pips">'+Array.from({length:max},(_,j)=>'<i class="'+(j<lv?"on":"")+'"></i>').join("")+'</span>';
  const acts=lv>=max?'<b class="maxed">'+tx("max")+'</b>':'<nav>'+btn("skill:"+i,money(cost),"gold"+(SAVE.coins<cost?" poor":""),"",SAVE.coins<cost)+adBtn("skillAd:"+i,tx("watch")+' '+have+'/'+SKILL_ADS)+'</nav>';
  return '<article class="skill"><div class="ico">'+s.icon+'</div><div class="info"><strong>'+lst("sk",i)+'</strong>'+pips+'<small>'+lst("sd",i)+'</small></div>'+acts+'</article>';
 }).join("");
 setState("skills",topbar()+panel(tx("skills"),'<div class="list">'+rows+'</div>',"skills"));
}
function prizeText(p){
 if(!p)return "";
 if(p.type==="coins")return money(p.n);
 if(p.type==="item"||p.type==="itemProgress")return tx(p.type==="item"?"prizeItem":"prizeProgress")+" · "+tx(TABS[p.t])+" #"+(p.i+1);
 return (p.type==="skill"?lst("sk",p.i)+" ↑":tx("prizeSkill")+" · "+lst("sk",p.i));
}
function chest(){
 menuScene();const c=chestDay(SAVE),left=CHEST.adSpins-c.spins,odds=chestOdds(SAVE);
 const act=!c.free?btn("spinFree",icon("gift")+tx("open")+' · '+tx("free"),"green"):left>0?adBtn("spinAd",tx("watch")+" · "+left+" "+tx("spinsLeft"),"green"):'<b class="maxed">'+tx("tomorrow")+'</b>';
 const prize=chestPrize?'<article class="prize"><small>'+tx("prize")+'</small><h3>'+prizeText(chestPrize)+'</h3></article>':'';
 setState("chest",topbar()+panel(tx("chest"),'<div class="chestbox'+(chestPrize?' opened':'')+'">🎁</div><p>'+tx("chestText")+'</p><div class="odds" dir="ltr">🪙 '+odds.coins+'% · 👕 '+odds.item+'% · 👕+ '+odds.progress+'% · ⚡+ '+odds.skill+'%</div>'+prize+act,"chest"));
}
function chooseLanguage(back=languageBack){
 languageBack=back;const show=back!=="pause";if(show)menuScene();
 setState("language",(show?topbar():"")+panel(tx("language"),'<div class="languages">'+LANGS.map(([c,n])=>btn("select-language:"+c,'<span dir="auto">'+esc(n)+'</span>',SAVE.language===c?"gold":"")).join("")+'</div><nav>'+btn("help",icon("help")+tx("how"))+(ads.privacyAvailable()?btn("privacy",tx("privacy")):"")+'</nav>',"",back),show);
}
function how(from="language"){
 helpBack=from;
 const show=languageBack!=="pause"||from==="home";if(show)menuScene();
 setState("help",(show?topbar():"")+panel(tx("how"),'<div class="help">'+lang().tips.map((x,i)=>'<p><b>'+(i+1)+'</b> '+esc(x)+'</p>').join("")+'<div class="power-list">'+Object.entries(POWERS).map(([k,p])=>'<span><b>'+p.icon+'</b>'+esc(lang().powers[k])+'</span>').join("")+'</div></div>'+btn(show?"go":"resume",icon("play")+tx(show?"play":"resume"),"green"),"helpp",from),show);
}
function start(i){
 if(!validStage(i)||i>SAVE.open)return;
 audioStart();audioMode(SAVE.audio);currentIndex=i;awarded=false;doubled=false;record=false;spinachAd=false;timeAd=false;
 run=stageRun(i);view.build(run);view.equip(SAVE.look);setState("playing","",false);refreshSpeaker();syncHud(true);
 toast(worldName(i)+" · "+tx("stage")+" "+fmt(i+1));
}
function showPause(){
 const offer=!spinachAd&&run.power<5?'<article>'+adBtn("spinachAd",tx("watch")+" · "+tx("spinachAd"),"green")+'</article>':"";
 const timeOffer=!timeAd&&run.remaining<90?'<article>'+adBtn("timeAd",tx("watch")+" · +30 s","gold")+'</article>':"";
 setState("pause",panel(tx("pause"),btn("resume",icon("play")+tx("resume"),"green")+offer+timeOffer+
 '<nav>'+round("home","home",tx("home"))+'<div>'+speaker()+'</div>'+round("language","lang",tx("language"))+round("retry","retry",tx("restart"))+'</nav>',"pausep","resume"),false);
}
function pause(){if(state==="playing"&&!ads.busy())showPause()}
function summary(){
 return '<div class="summary"><b>'+tx("paint")+'<em>'+fmt(run.collected)+'/'+fmt(run.level.goal)+'</em></b><b>'+tx("score")+'<em>'+short(run.score)+'</em></b><b>'+COIN+'<em>+'+fmt(run.coins*(doubled?2:1))+'</em></b></div>';
}
function finish(){
 if(state!=="playing")return;
 if(run.status==="won"&&!awarded){record=run.index===SAVE.open;win(currentIndex,run.score,run.stars(),run.coins);awarded=true}
 showResult();
}
function showResult(){
 if(run.status==="won"){
   const next=validStage(currentIndex+1)?btn("next",tx("next")+icon("next"),"green"):btn("stages",tx("stages"),"green");
   setState("won",panel(record?tx("record"):tx("victory"),'<div class="stars">'+starsTxt(run.stars())+'</div>'+summary()+
    (!doubled?adBtn("double",tx("watch")+' · ×2 '+money(run.coins),"gold"):"")+next+
    '<nav>'+round("home","home",tx("home"))+btn("retry",icon("retry")+tx("retry"))+'</nav>',"results","home"),false);
 }else setState("lost",panel(tx("lost"),summary()+
   (run.continues<2?adBtn("reward",tx("reward"),"green"):"")+'<nav>'+round("home","home",tx("home"))+btn("retry",icon("retry")+tx("retry"))+'</nav>',"results","home"),false);
}
let hudStamp="";
function syncHud(force=false){
 if(!run)return;const p=run.p,eff=["wide","slow","anchor","fire","net","spray"].filter(k=>run[k]>0);
 const stamp=[Math.ceil(run.remaining),p.hearts,run.collected,run.power,Math.ceil(p.golden),run.serve,run.balls.length,SAVE.coins+run.coins,...eff.map(k=>k+Math.ceil(run[k]))].join(",");
 if(!force&&stamp===hudStamp)return;hudStamp=stamp;
 $("points").innerHTML=tx("stage")+' '+short(run.index+1)+'<small>⌛ '+fmt(Math.ceil(run.remaining))+'</small>';
 $("hearts").textContent="♥".repeat(Math.max(0,p.hearts))+"♡".repeat(Math.max(0,p.maxHearts-p.hearts));
 $("block-count").textContent=tx("paint")+" ◆ "+run.collected+"/"+run.level.goal;
 $("block-bar").style.width=(run.progress*100)+"%";
 $("effects").innerHTML=(run.level.boss?'<span>⚓ '+tx("boss")+'</span>':"")+(p.golden?'<span>✦ '+Math.ceil(p.golden)+'</span>':"")+eff.map(k=>'<span title="'+esc(lang().powers[k])+'">'+POWERS[k].icon+(run[k]>90?"":" "+Math.ceil(run[k]))+'</span>').join("");
 $("hud-coins").innerHTML=COIN+" "+short(SAVE.coins+run.coins);
 $("power-num").textContent=run.power;$("power").disabled=!run.power||p.golden>0;
 $("power-text").textContent=tx("spinach");$("power").title=tx("spinach");$("power").setAttribute("aria-label",tx("spinach")+" "+run.power);
 $("launch").classList.toggle("ready",run.serve);$("launch").querySelector("small").textContent=tx("launch");$("launch").setAttribute("aria-label",SAVE.language==="en"?"Launch ball":tx("launch"));
 $("move-left").querySelector("small").textContent=tx("left");$("move-left").setAttribute("aria-label",SAVE.language==="en"?"Move left":tx("left"));
 $("move-right").querySelector("small").textContent=tx("right");$("move-right").setAttribute("aria-label",SAVE.language==="en"?"Move right":tx("right"));
 $("pause").setAttribute("aria-label",tx("pause"));hint.textContent=lang().hint;
}
function power(){
 if(state==="playing"&&run.boost()){
   cue("power");view.effect({name:"power",x:run.p.x,z:run.p.z});toast(lang().powers.spinach+" ✦");syncHud();
 }
}
function refreshSpeaker(){
 if(!$("hud-sound").querySelector("button"))$("hud-sound").innerHTML=speaker();
 for(const el of document.querySelectorAll('[data-action="audio"]')){el.innerHTML=speakerInner();el.title=lst("sound",SAVE.audio);el.setAttribute("aria-label",lst("sound",SAVE.audio))}
}
function reward(kind,done,failed){
 if(ads.busy())return;
 ads.show(kind,got=>{if(got){done()}else{toast(tx("unavailable"));failed?.()}});
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b||b.disabled||ads.busy())return;
 audioStart();cue("click");const [a,arg]=b.dataset.action.split(":");
 switch(a){
  case"play":if(!SAVE.tutorial){SAVE.tutorial=true;save();languageBack="home";how("home")}else start(SAVE.open);break;
  case"go":start(SAVE.open);break;case"stage":start(+arg);break;case"home":languageBack="home";home();break;
  case"stages":stages();break;case"page":stages(+arg);break;
  case"wardrobe":shop={tab:0,tryOn:[...SAVE.look]};wardrobe();break;
  case"shopClose":view.equip(SAVE.look);home();break;
  case"tab":if(LOOKS[+arg]){shop.tab=+arg;wardrobe()}break;
  case"pick":if(LOOKS[shop.tab]?.[+arg]){shop.tryOn[shop.tab]=+arg;wardrobe()}break;
  case"wear":{const t=shop.tab,i=shop.tryOn[t];if(equip(SAVE,t,i)){save();wardrobe()}break}
  case"buy":{const t=shop.tab,i=shop.tryOn[t];if(buyItem(SAVE,t,i)){equip(SAVE,t,i);save();cue("life");wardrobe()}break}
  case"adItem":{const t=shop.tab,i=shop.tryOn[t];reward("rewarded",()=>{const q=itemWatch(SAVE,t,i,true);if(q){if(q.unlocked)equip(SAVE,t,i);save();toast(tx(q.unlocked?"prizeItem":"rewarded"))}if(state==="shop")wardrobe()});break}
  case"skills":skills();break;
  case"skill":if(buySkill(SAVE,+arg)){save();cue("life");skills()}break;
  case"skillAd":{const i=+arg;reward("rewarded",()=>{const q=skillWatch(SAVE,i,true);if(q){save();toast(q.upgraded?lst("sk",i)+" ↑":tx("rewarded"))}if(state==="skills")skills()});break}
  case"chest":chestPrize=null;chest();break;
  case"spinFree":{const p=openChest(SAVE,"free");if(p){chestPrize=p;save();cue("life");chest()}break}
  case"spinAd":reward("rewarded",()=>{const p=openChest(SAVE,"ad",true);if(p){chestPrize=p;save();cue("life")}if(state==="chest")chest()});break;
  case"language":chooseLanguage(state==="pause"?"pause":state==="help"?languageBack:"home");break;
  case"help":how("language");break;
  case"select-language":if(L[arg]){SAVE.language=arg;document.documentElement.lang=arg;save();chooseLanguage(languageBack);refreshSpeaker()}break;
  case"privacy":ads.privacy();break;
  case"pause":showPause();break;
  case"resume":setState("playing","",false);refreshSpeaker();syncHud(true);break;
  case"retry":ads.between(Object.keys(SAVE.stars).length,()=>start(currentIndex));break;
  case"next":if(validStage(currentIndex+1))ads.between(Object.keys(SAVE.stars).length,()=>start(currentIndex+1));break;
  case"spinachAd":{const active=run;if(!spinachAd&&run.power<5)reward("rewarded",()=>{if(run===active&&!spinachAd&&run.addCharge()){spinachAd=true;toast(tx("spinachAd"));if(state==="pause")showPause()}});break}
  case"timeAd":{const active=run;if(!timeAd)reward("rewarded",()=>{if(run===active&&!timeAd){timeAd=true;run.remaining+=30;toast("+30 s");if(state==="pause")showPause()}});break}
  case"reward":{const active=run;reward("rewarded",()=>{if(run===active&&run.continueRun()){setState("playing","",false);refreshSpeaker();syncHud(true);toast(tx("rewarded"))}});break}
  case"double":{if(doubled||!awarded)break;const active=run;b.disabled=true;reward("rewardedInterstitial",()=>{if(run===active&&!doubled){doubled=true;SAVE.coins=Math.min(Number.MAX_SAFE_INTEGER,SAVE.coins+run.coins);save();toast(tx("rewarded"));if(state==="won")showResult()}},()=>{b.disabled=false});break}
  case"audio":SAVE.audio=(SAVE.audio+1)%3;audioMode(SAVE.audio);save();refreshSpeaker();break;
 }
});

const canvas=$("world");
canvas.addEventListener("pointerdown",e=>{if(state!=="playing"||dragId!==null)return;e.preventDefault();dragId=e.pointerId;canvas.setPointerCapture(e.pointerId);dragTarget=view.pick(e.clientX,e.clientY)});
canvas.addEventListener("pointermove",e=>{if(e.pointerId===dragId&&state==="playing")dragTarget=view.pick(e.clientX,e.clientY)});
for(const k of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(k,e=>{if(e.pointerId===dragId){dragTarget=null;dragId=null}});
$("pause").addEventListener("click",pause);$("power").addEventListener("click",power);
for(const b of controls.querySelectorAll("[data-hold]")){
 b.addEventListener("pointerdown",e=>{e.preventDefault();if(state!=="playing")return;held.set(e.pointerId,b.dataset.hold);b.setPointerCapture(e.pointerId);b.classList.add("pressed");if(b.id==="launch"&&run.launch())cue("launch")});
 for(const k of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(k,e=>{held.delete(e.pointerId);b.classList.remove("pressed")});
}
function goBack(){
 if(ads.busy())return true;
 if(state==="playing"){pause();return true}
 if(state==="pause"){setState("playing","",false);refreshSpeaker();syncHud(true);return true}
 if(state==="language"){if(languageBack==="pause")showPause();else home();return true}
 if(state==="help"){if(helpBack==="language")chooseLanguage(languageBack);else home();return true}
 if(["shop","skills","chest","stages","won","lost"].includes(state)){languageBack="home";home();return true}
 return false;
}
window.jawkBack=goBack;
const keys=new Set(["ArrowLeft","ArrowRight","KeyA","KeyD","KeyZ","Enter"]);
addEventListener("keydown",e=>{
 if(state==="playing"&&keys.has(e.code)){e.preventDefault();down.add(e.code)}
 else if(state==="playing"&&e.code==="Space"&&!e.repeat){e.preventDefault();power()}
 else if((e.code==="Escape"||e.code==="KeyP"&&["playing","pause"].includes(state))&&!e.repeat){if(goBack())e.preventDefault()}
});
addEventListener("keyup",e=>down.delete(e.code));
addEventListener("blur",()=>{resetInput();if(state==="playing")pause()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="playing")pause()});
const hold=(name,...cs)=>[...held.values()].includes(name)||cs.some(k=>down.has(k));
const input=()=>({target:dragTarget,x:(hold("right","ArrowRight","KeyD")?1:0)-(hold("left","ArrowLeft","KeyA")?1:0),launch:hold("launch","KeyZ","Enter")});
function loop(now){
 const dt=Math.min(.10,Math.max(0,(now-last)/1000));last=now;
 if(frozen){requestAnimationFrame(loop);return}
 if($("toast").classList.contains("on")&&now>toastUntil)$("toast").classList.remove("on");
 if(view&&run){
   if(state==="playing"){
     acc+=dt;
     while(acc>=1/60){
       run.step(1/60,input());acc-=1/60;
       for(const e of run.events){cue(e.name);view.effect(e);
         if(POWERS[e.name])toast(POWERS[e.name].icon+" "+lang().powers[e.name]);
         else if(e.name==="anchorCatch"||e.name==="netCatch")toast(lang().powers[e.name==="anchorCatch"?"anchor":"net"]);
         else if(e.name==="brick"&&e.combo>2&&e.combo%3===0)toast(tx("combo")+" ×"+e.combo);
       }
       if(run.status!=="play"){finish();break}
     }
     syncHud();
   }
   view.render(dt,run);
 }
 requestAnimationFrame(loop);
}
(async()=>{try{
 await loadModels("assets/",loadingStep);view=new BreakerView(canvas,SAVE.look);
 run=stageRun(SAVE.open);view.build(run);view.setMode("show",-.48);view.render(.016,run);
 await loadingDone();home();refreshSpeaker();requestAnimationFrame(loop);ads.initAds();
 if(location.protocol==="http:"&&["127.0.0.1","localhost"].includes(location.hostname)&&new URLSearchParams(location.search).has("qa"))
 window.__QA={get state(){return state},get run(){return run},get view(){return view},reflectX,freeze(v){frozen=v},start(i){if(validStage(i)){SAVE.open=Math.max(SAVE.open,i);SAVE.tutorial=true;start(i)}},power,forceLost(){run.p.hearts=0;run.status="lost";finish()}};
}catch(e){
 console.error(e);setState("error",panel("Popeye Breaker","<p>"+esc(e.message)+"</p>"+btn("home",tx("back"))),false);
}})();
