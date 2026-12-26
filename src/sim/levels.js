export const WORLDS=[
{en:"Oak Dock",tr:"Meşe Rıhtımı",floor:0x225d70,frame:0x9d7145,accent:0xe3a85e,sky:0x354b56,colors:[0xc98649,0x527d9e,0xb94c3e,0x4e9b83,0xe4c46e]},
{en:"Copper Foundry",tr:"Bakır Dökümhane",floor:0x4a4955,frame:0x94593e,accent:0xffc474,sky:0x4c3d42,colors:[0xc16a42,0xe7ba65,0x7b9cb4,0x5bb2a1,0x993e40]},
{en:"Ice Hold",tr:"Buz Ambarı",floor:0x2d587e,frame:0x7b9bab,accent:0xc0e8ff,sky:0x2b4161,colors:[0x58b3d7,0xb2d8e6,0xcf8254,0x7f92bb,0xffd783]},
{en:"Jungle Cargo",tr:"Orman Kargosu",floor:0x315e50,frame:0x876641,accent:0xe6c978,sky:0x2b4439,colors:[0x76b46d,0xda9859,0xc95e4a,0x51aeb1,0xe5d179]},
{en:"Steel Harbor",tr:"Çelik Liman",floor:0x3e4c69,frame:0x566f83,accent:0xb5d1f3,sky:0x263349,colors:[0x7596bc,0xdba766,0x597482,0x655fb1,0xb74942]},
{en:"Golden Fleet",tr:"Altın Filo",floor:0x685235,frame:0xa6763d,accent:0xffdb87,sky:0x473a37,colors:[0xefc86a,0xd68745,0x45a89e,0x9665af,0xbe5445]}];
export const TOTAL=30,HALF_X=4.8,HALF_Z=7.4,PADDLE_Z=5.82;
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
export function level(i){if(!Number.isInteger(i)||i<0||i>=TOTAL)throw RangeError("stage");let world=Math.floor(i/5),stage=i%5,boss=stage===4,theme=WORLDS[world],R=rng(133+i*487),rows=3+Math.floor(stage/2)+Math.floor(world/3),cols=7,bricks=[];
for(let z=0;z<rows;z++)for(let x=0;x<cols;x++){let pattern=(i%5);if(!boss&&((pattern===0&&z===0&&(x===0||x===6))||(pattern===1&&z%2===1&&x===3)||(pattern===2&&z===1&&(x===1||x===5))||(pattern===3&&z===0&&x%3===0)))continue;let hp=boss&&z===0?3:(world>1&&R()<.22||stage>1&&R()<.18)?2:1;let drop=R()<.23?["wide","multi","slow","life"][Math.floor(R()*4)]:null;bricks.push({id:bricks.length,x:(x-3)*1.30,z:-5.65+z*.89,w:1.19,h:.78,hp,maxHp:hp,color:theme.colors[(x+z+world)%5],drop})}
return {i,world,stage,theme,boss,bricks,goal:bricks.length,limit:210+world*22+stage*15,speed:7.1+world*.42+stage*.24,paddle:1.48-world*.047-stage*.027}}
