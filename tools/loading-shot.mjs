// Genuine portrait gameplay frame for the black-and-white progress loading screen.
// No game simulation or store publication; Chromium only creates a local image.
import {openBrowser,wait} from "./browser.mjs";
const b=await openBrowser(2),{page,errors}=b;try{
 await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
 await page.evaluate(()=>document.fonts.ready);
 await page.evaluate(()=>window.__QA.start(0));await wait(page,()=>window.__QA.state==="playing");
 await page.evaluate(()=>{const f=document.getElementById("jawk-fullscreen");if(f)f.hidden=true;document.getElementById("hint").hidden=true});
 await page.waitForTimeout(2200);
 await page.screenshot({path:process.argv[2]||"loading-shot.png"});
 if(errors.length)throw Error(errors.join("\n"));
 console.log("Portrait gameplay source captured");
}finally{await b.close()}
