import fs from "node:fs";
const b64=p=>fs.readFileSync(p).toString("base64");
let html=fs.readFileSync("web/index.html","utf8"),css=fs.readFileSync("web/style.css","utf8"),js=fs.readFileSync("web/main.js","utf8");
const map={"assets/models.bin":"data:application/octet-stream;base64,"+b64("web/assets/models.bin"),"assets/popeye-kafa.glb":"data:model/gltf-binary;base64,"+b64("web/assets/popeye-kafa.glb")};
for(const path of ["assets/loading.webp","assets/cover.webp"]){const data="data:image/webp;base64,"+b64("web/"+path);html=html.replaceAll(path,data);css=css.replaceAll(path,data);js=js.replaceAll(path,data)}
for(const path of ["assets/font/sign.woff2","assets/font/sign-ext.woff2"])css=css.replaceAll(path,"data:font/woff2;base64,"+b64("web/"+path));
js=js.replaceAll("</script","<\\/script");
html=html.replace('<link rel="icon" type="image/png" href="favicon.png">','<link rel="icon" type="image/png" href="data:image/png;base64,'+b64("web/favicon.png")+'">').replace('<link rel="stylesheet" href="style.css">',()=>"<style>"+css+"</style>").replace('<script src="main.js"></script>',()=>'<script>const _fetch=window.fetch.bind(window),_assets='+JSON.stringify(map)+';window.fetch=(p,...a)=>_fetch(_assets[p]||p,...a);</script><script>'+js+'</script>');
fs.mkdirSync("dist",{recursive:true});fs.writeFileSync("dist/Popeye-Breaker-v1.1.0.html",html);
