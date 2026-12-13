const d = require('./draw.cjs');
const { C, out, smooth, spring, lerp, rgba, group, rect, poly, line, dot,
  ring, grad, icon, marker, text, micro, panel, headline, mast, brandLogo, clip } = d;

function chapter(scene, seconds) {
  mast(scene.section ?? scene.topic);
  headline(scene.headline, seconds, .04, {size:52, y:212, gap:50, accent:scene.headline.length-1});
  if (scene.support) {
    const y = 224 + (scene.headline.length-1)*50 + 23;
    group(46,y,()=>text(scene.support,0,0,19,{color:C.muted,max:419}),1,0,out(seconds,.18,.5));
  }
}

function plate(cx, cy, width, height, depth, accent=false) {
  const left=[cx-width/2,cy], top=[cx,cy-height/2];
  const right=[cx+width/2,cy], front=[cx,cy+height/2], bottom=[cx,cy+height/2+depth];
  poly([left,front,bottom,[left[0],cy+depth]],accent?'#AB1E2B':'#2B3540',C.ink);
  poly([front,right,[right[0],cy+depth],bottom],accent?'#761624':'#12171D',C.ink);
  poly([left,top,right,front],grad(left[0],top[1],right[0],front[1],[
    [0,accent?C.redLight:'#4A5867'],[.3,accent?C.red:C.shell],[1,accent?C.deep:C.ink]
  ]),accent?C.redLight:'#627180');
}

function inbox(scene,t) {
  chapter(scene,t);
  const rise=out(t,-.05,.55), items=scene.items;
  group(256,586,()=>{
    for(let k=0;k<3;k++) {
      const wave=(t*.55+k/3)%1;
      ring(0,53,35+156*wave,15+52*wave,rgba(C.redLight,.4*(1-wave)),1);
    }
    plate(0,70,330,116,15);
    plate(0,55,330,116,13);
    plate(0,42,330,116,10,true);
    items.forEach((item,i)=>{
      const arrive=out(t,.12+i*.18,.52);
      const offset=i-(items.length-1)/2;
      group((i%2?14:-21)+(1-arrive)*(i%2?145:-145),-40+57*offset+(1-arrive)*30+Math.sin(t*2+i)*2,()=>{
        panel(-150,-24,300,50,8);
        const color=i===items.length-1?C.redLight:C.blue;
        rect(-140,-15,33,32,rgba(color,.09),rgba(color,.28),6);
        icon(item.icon??'chat',-132,-7,17,color);
        text(item.title,-94,0,19,{weight:700,max:230});
        if(item.detail)micro(item.detail,-94,16,C.muted,10);
        dot(135,0,3,color);
      },1,(i%2?.045:-.035),arrive);
    });
  },.88+rise*.19,-.027);
}

function core(scene,t) {
  chapter(scene,t);
  const open=out(t,0,.7), spacing=out(t,.15,1);
  group(256,533,()=>{
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4+.18;
      const dx=Math.cos(angle), dy=Math.sin(angle)*.46;
      const p=out(t,.20+i*.048,.6);
      const [x,y]=[dx*156,dy*156], [endX,endY]=[lerp(x,dx*213,p),lerp(y,dy*213,p)];
      line(x,y,endX,endY,rgba(C.blue,.4),1.1);
      dot(endX,endY,2.6,C.blue);
    }
    const levitate=Math.sin(t*2.3)*2.2;
    plate(0,74,255,114,14);
    plate(0,69-26*spacing,253,113,11,true);
    plate(0,66-53*spacing,251,112,13);
    const top=61-94*spacing+levitate;
    plate(0,top,249,111,13);
    marker(0,top,33);
    const pulse=smooth(t,0,.85);
    if(pulse<1)ring(0,24,12+250*pulse,6+101*pulse,rgba(C.redLight,(1-pulse)*.56),1.5);
  },.14+open*.97);
}

function flow(scene,t) {
  chapter(scene,t);
  const entries=scene.items, top=379, step=Math.min(110,360/entries.length);
  const end=top+(entries.length-1)*step+33;
  line(70,top+33,70,lerp(top+33,end,out(t,.05,1.15)),C.steel,2);
  entries.forEach((item,i)=>{
    const p=out(t,.13+i*.22,.50), arrival=spring(t,.42+i*.31,.39), y=top+i*step;
    group(0,y,()=>{
      group(70,33,()=>marker(0,0,16,i===entries.length-1?C.mint:C.red),.69+.31*arrival,0,p);
      line(80,33,101,33,C.steel,1);
      group(101+(1-p)*29,0,()=>{
        panel(0,0,360,64,9);
        icon(item.icon??'arrow',14,21,22,i===entries.length-1?C.mint:C.redLight);
        text(item.title,51,27,21,{weight:700,max:290});
        if(item.detail)text(item.detail,51,48,15,{color:C.muted,max:290});
      });
    },1,0,p);
  });
}

function close(scene,t) {
  const timelineScale=Math.min(1,scene.duration*.45/1.98);
  const reveal=t/timelineScale;
  brandLogo(132,228,252,out(reveal,0,1.26));
  const title=scene.headline[0];
  clip(45,465,426,55,()=>text(title,258,512+(1-out(reveal,.62,.5))*56,45,{align:'center',weight:700,tracking:-.9,max:418}));
  if(scene.support)group(258,558,()=>text(scene.support,0,0,21,{align:'center',color:C.muted,max:418}),1,0,out(reveal,.87,.44));
  if(scene.cta)group(258,648,()=>{
    rect(-158,-26,316,52,grad(-158,-26,158,26,[[0,'#A71929'],[.55,C.red],[1,'#9F1827']]),'#DB4C59',9);
    text(scene.cta,0,6,18,{align:'center',weight:700,tracking:.6,max:284});
  },1,0,out(reveal,1.37,.42));
  if(scene.url)group(258,720,()=>text(scene.url,0,0,17,{mono:true,align:'center',max:416}),1,0,out(reveal,1.67,.32));
}
module.exports={inbox,core,flow,close};
