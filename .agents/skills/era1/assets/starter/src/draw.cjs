const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const brand = path.join(root, 'assets', 'brand');
const {color}=require('../assets/brand/tokens.json');
const C = {
  bg:color.hero, ink:color.background, panel:color.surface, shell:color.node, line:color.border,
  steel:'#474D53', muted:color.muted, white:'#F2F4F7', red:color.primary, redLight:color.crimsonLight,
  deep:'#7E1822', mint:color.success, blue:color.blueprint, gold:color.warning
};
const families={SpaceGrotesk:[400,500,600,700],JetBrainsMono:[400,700]};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,p)=>a+(b-a)*p;
const ramp=(t,s,d)=>clamp((t-s)/d);
const out=(t,s,d)=>1-(1-ramp(t,s,d))**4;
const smooth=(t,s,d)=>{const u=ramp(t,s,d);return u*u*(3-2*u)};
const spring=(t,s,d)=>{const u=ramp(t,s,d);return u===1?1:1-Math.exp(-7*u)*Math.cos(8*u)};
const rgba=(hex,a)=>'rgba('+[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(',')+','+clamp(a)+')';
let g, logo, facets, background;
function ctx(context){g=context}
function group(x,y,fn,scale=1,rotation=0,alpha=1){if(alpha<=0||scale<=0)return;g.save();g.translate(x,y);g.rotate(rotation);g.scale(scale,scale);g.globalAlpha*=clamp(alpha);fn();g.restore()}
function clip(x,y,w,h,fn,r=0){g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();fn();g.restore()}
function rect(x,y,w,h,fill,edge,r=0,sw=1){if(w<=0||h<=0)return;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));paint(fill,edge,sw)}
function paint(fill,edge,sw){if(fill){g.fillStyle=fill;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=sw;g.stroke()}}
function poly(points,fill,edge,sw=1,close=true){if(points.length<2)return;g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);if(close)g.closePath();paint(fill,edge,sw)}
function line(x,y,X,Y,col=C.line,sw=1){poly([[x,y],[X,Y]],null,col,sw,false)}
function ring(x,y,rx,ry,col,sw=1,a=0,b=2*Math.PI){g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);paint(null,col,sw)}
function dot(x,y,r,col){g.beginPath();g.arc(x,y,Math.max(0,r),0,2*Math.PI);paint(col)}
function curve(a,b,c,d,col,sw=1,amount=1){
  const points=[];for(let i=0;i<=32;i++){const t=i/32*clamp(amount),u=1-t;points.push([0,1].map(j=>u**3*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t**3*d[j]))}poly(points,null,col,sw,false);return points.at(-1)
}
function text(str,x,y,size,opt={}){
  const {color=C.white,weight=500,mono=false,align='left',max=0,tracking=0}=opt;
  const family=mono?'JetBrainsMono':'SpaceGrotesk';
  const instance=families[family].find(w=>w>=weight)??700;
  g.font=size+'px "ERA-'+family+'-'+instance+'"';g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=color;g.letterSpacing=tracking+'px';
  const width=g.measureText(str).width;
  if(max&&width>max){g.save();g.translate(x,y);g.scale(max/width,1);g.fillText(str,0,0);g.restore()}else g.fillText(str,x,y);
  g.letterSpacing='0px';
}
function micro(str,x,y,color=C.muted,size=10){text(str,x,y,size,{mono:true,color,weight:500,tracking:.65})}
function grad(x,y,X,Y,stops){const a=g.createLinearGradient(x,y,X,Y);stops.forEach(([s,c])=>a.addColorStop(s,c));return a}
function panel(x,y,w,h,r=10){rect(x+2,y+7,w,h,rgba(C.bg,.6),null,r);rect(x,y,w,h,grad(x,y,x+w*.4,y+h,[[0,'#202731'],[.42,C.panel],[1,'#10151B']]),'#39424F',r);line(x+r,y+.5,x+w*.65,y+.5,rgba(C.white,.15),1)}
const icons={
 mail:[[[2,5],[22,5],[22,19],[2,19],[2,5],[12,13],[22,5]]],
 chat:[[[3,4],[21,4],[21,16],[11,16],[6,21],[6,16],[3,16],[3,4]]],
 check:[[[4,12],[9,17],[20,6]]],up:[[[4,18],[18,4]],[[6,4],[18,4],[18,16]]],
 clock:[[[12,5],[12,12],[17,15]]], calendar:[[[3,6],[21,6],[21,21],[3,21],[3,6]],[[7,3],[7,8]],[[17,3],[17,8]],[[3,11],[21,11]]],
 filter:[[[2,4],[22,4],[15,12],[15,18],[9,21],[9,12],[2,4]]],
 pause:[[[8,5],[8,19]],[[16,5],[16,19]]],
 contact:[[[3,20],[5,16],[9,14],[15,14],[19,16],[21,20]]], arrow:[[[3,12],[21,12]],[[14,5],[21,12],[14,19]]],
 search:[[[16,16],[22,22]]],stack:[[[2,8],[12,3],[22,8],[12,13],[2,8]],[[2,12],[12,17],[22,12]],[[2,16],[12,21],[22,16]]],
 bolt:[[[14,2],[4,14],[11,14],[9,22],[21,9],[13,9],[14,2]]]
};
function icon(name,x,y,size,col=C.white,sw=1.8){group(x,y,()=>{if(name==='clock')ring(12,12,10,10,col,sw);if(name==='contact')ring(12,7,4,4,col,sw);if(name==='search')ring(10,10,7,7,col,sw);for(const p of icons[name]||[])poly(p,null,col,sw,false)},size/24)}
function marker(x,y,sz=16,col=C.red){group(x,y,()=>{rect(-sz/2,-sz/2,sz,sz,col,null,sz*.21);icon('up',-sz*.30,-sz*.30,sz*.63,C.white,2.25)})}
function chip(str,x,y,w,col=C.mint){rect(x,y,w,23,rgba(col,.09),rgba(col,.38),5);dot(x+11,y+11.5,2.7,col);text(str,x+19,y+16,11,{mono:true,color:col,max:w-24})}
function brandLogo(x,y,w,assembly=1){const h=w*840/940;if(assembly>=1){g.drawImage(logo,x,y,w,h);return}
 const kicks=[[-.42,-.15],[.49,.12],[.03,-.46],[.32,-.27],[-.45,.34],[.48,.39]];
 facets.forEach((im,i)=>{const p=out(assembly,i*.047,.74);group(x+w/2+kicks[i][0]*w*(1-p),y+h/2+kicks[i][1]*h*(1-p),()=>g.drawImage(im,-w/2,-h/2,w,h),.88+.12*p,(1-p)*(i%2?1:-1)*.12,p)})}
async function setup(){
 for(const [family,weights] of Object.entries(families)){
   for(const weight of weights){
     const alias='ERA-'+family+'-'+weight;
     if(!GlobalFonts.registerFromPath(path.join(brand,family+'-'+weight+'.ttf'),alias))throw Error('Unable to load '+alias);
   }
 }
 const svg=fs.readFileSync(path.join(brand,'automation-era-brand.svg'),'utf8');logo=await loadImage(Buffer.from(svg));const outer=svg.match(/<g id="reference-a"[^>]*>/)[0];const groups=[...svg.slice(svg.indexOf(outer)+outer.length).matchAll(/<g id="[^"]+">[\s\S]*?<\/g>/g)].map(m=>m[0]);
 if(groups.length!==6)throw Error('Expected six official logo groups');
 facets=await Promise.all(groups.map(gr=>loadImage(Buffer.from(svg.slice(0,svg.indexOf(outer))+outer+gr+'</g></svg>'))));
}
function backdrop(t){if(!background||background.width!==g.canvas.width){
 const size=g.canvas.width; background=createCanvas(size,Math.round(size*16/9));const bg=background.getContext('2d');bg.scale(size/540,size/540);bg.fillStyle=C.bg;bg.fillRect(0,0,540,960);
 const halo=bg.createRadialGradient(350,490,1,350,490,510);halo.addColorStop(0,'#1B2129');halo.addColorStop(.55,'#101419');halo.addColorStop(1,C.bg);bg.fillStyle=halo;bg.fillRect(0,0,540,960);
 // Sparse screen print texture, generated once at output resolution.
 let seed=17413;for(let i=0;i<21000;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=(seed>>>8)/16777216*540;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=(seed>>>8)/16777216*960;bg.fillStyle=i%4===0?'#FFFFFF0B':'#00000016';bg.fillRect(x,y,.75,.75)}
 }
 g.drawImage(background,0,0,540,960);
 // A wide architectural field gives the camera room outside the mobile safe area.
 group(270,645,()=>{for(let i=-11;i<=11;i++){line(i*60-340,-45,i*60+340,235,'#91A2B40A',.7);line(i*60+340,-45,i*60-340,235,'#91A2B40A',.7)}},1,0,.8);
}
function mast(section,t){line(46,134,465,134,C.line);brandLogo(45,96,29);text('AUTOMATION ERA',81,115,12.5,{weight:700,tracking:.75});text(section.toUpperCase(),465,115,10,{mono:true,align:'right',color:C.muted,tracking:.65,max:235});rect(46,133,36,2,C.red)}
function headline(lines,t,start=.04,opts={}){const {size=48,x=45,y=211,gap=48,accent=-1,max=419}=opts;
 lines.forEach((str,i)=>{const p=out(t,start+i*.115,.54);clip(x-4,y+i*gap-size, max+8,size+8,()=>text(str,x,y+i*gap+(1-p)*(size+8),size,{weight:700,tracking:-size*.021,color:i===accent?C.redLight:C.white,max}))})
}
function ticks(x,y,w,count,col=C.line){for(let i=0;i<=count;i++)line(x+w*i/count,y,x+w*i/count,y+(i%5===0?7:3),col,.8)}
module.exports={C,ctx,get g(){return g},clamp,lerp,ramp,out,smooth,spring,rgba,group,clip,rect,poly,line,ring,dot,curve,text,micro,grad,panel,icon,marker,chip,brandLogo,setup,backdrop,mast,headline,ticks};

