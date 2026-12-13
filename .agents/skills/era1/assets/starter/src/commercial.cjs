const {createCanvas}=require('@napi-rs/canvas');
const d=require('./draw.cjs');
const presets=require('./layouts.cjs');
const custom=require('./custom-scenes.cjs');
const defaultStoryboard=require('../storyboard.json');

const layouts={...presets,...custom};
const defaultAnchor=[257,520];
function requireText(text,label) {
  if(typeof text!=='string'||!text.trim())throw Error(label+' must be non-empty text');
}
function compile(board) {
  requireText(board.topic,'topic');
  if(!/^[a-z0-9][a-z0-9-]*$/i.test(board.exportName??''))throw Error('exportName must use letters, digits and hyphens');
  const FPS=board.fps??60;
  if(![24,25,30,50,60].includes(FPS))throw Error('fps must be 24, 25, 30, 50 or 60');
  if(!Array.isArray(board.scenes)||!board.scenes.length)throw Error('Add at least one scene');
  const ids=new Set();
  let frames=0;
  const timeline=board.scenes.map(scene=>{
    requireText(scene.id,'scene.id');
    if(ids.has(scene.id))throw Error('Duplicate scene id '+scene.id);
    ids.add(scene.id);
    if(!Object.hasOwn(layouts,scene.layout)||typeof layouts[scene.layout]!=='function')throw Error('Unknown layout in '+scene.id);
    const count=Math.round(scene.duration*FPS);
    if(!Number.isFinite(scene.duration)||count<1||Math.abs(scene.duration*FPS-count)>1e-5)throw Error('Duration must align to whole frames in '+scene.id);
    if(!Array.isArray(scene.headline)||scene.headline.length<1||scene.headline.length>(scene.layout==='close'?1:3))throw Error('Check headline line count in '+scene.id);
    scene.headline.forEach(line=>requireText(line,scene.id+' headline'));
    if(scene.layout==='inbox'||scene.layout==='flow'){
      const limit=scene.layout==='inbox'?4:5;
      if(!Array.isArray(scene.items)||scene.items.length<1||scene.items.length>limit)throw Error(scene.id+' requires 1 to '+limit+' items');
      scene.items.forEach(item=>requireText(item.title,scene.id+' item title'));
    }
    const join=scene.join??(scene.layout==='close'?'signal':'mask');
    if(!['mask','signal','cut'].includes(join))throw Error('Unknown incoming join in '+scene.id);
    const anchor=scene.anchor??(scene.layout==='close'?[258,350]:defaultAnchor);
    if(!Array.isArray(anchor)||anchor.length!==2||!anchor.every(Number.isFinite))throw Error('Invalid anchor in '+scene.id);
    const first=frames;
    frames+=count;
    return {...scene,topic:board.topic,first,end:frames,join,anchor};
  });
  const coverScene=board.cover?timeline.find(scene=>scene.id===board.cover.scene):timeline[0];
  const coverTime=board.cover?.at??(coverScene?.duration??0)*.65;
  if(!coverScene||!Number.isFinite(coverTime)||coverTime<0||coverTime>=coverScene.duration)throw Error('Cover must refer to a scene and time within it');
  const coverFrame=coverScene.first+Math.min(coverScene.end-coverScene.first-1,Math.round(coverTime*FPS));
  if(board.audio!=null)requireText(board.audio,'audio');
  return {FPS,frames,timeline,coverFrame,audio:board.audio,exportName:board.exportName};
}

function bridge(previous,next,p) {
  const progress=d.smooth(p,0,1), alpha=Math.sin(Math.PI*p)**.7;
  const [x,y]=next.anchor.map((coordinate,i)=>d.lerp(previous.anchor[i],coordinate,progress));
  const arc=26*Math.sin(progress*Math.PI);
  for(let i=5;i>0;i--){
    d.rect(x-10-i*3,y-arc-10,20+i*2,20,d.rgba(d.C.red,alpha*.07),null,5);
  }
  d.group(x,y-arc,()=>d.marker(0,0,17+9*alpha),1,0,alpha);
}
const transitionSpan=scene=>Math.min(.34,scene.duration*.24);
function paintFrame(frame,timeline,FPS) {
  const index=timeline.findIndex(scene=>frame<scene.end);
  const scene=timeline[index], previous=timeline[index-1], next=timeline[index+1];
  const local=(frame-scene.first)/FPS, remaining=(scene.end-frame)/FPS;
  const draw=()=>layouts[scene.layout](scene,local);
  const span=transitionSpan(scene);
  if(previous&&scene.join!=='cut'&&local<span){
    const p=.5+local/(2*span);
    if(scene.join==='mask'){
      const advance=d.smooth(local,-span*.19,span*1.19);
      const split=540*advance;
      d.clip(split,0,540-split,960,()=>{
        const last=(previous.end-previous.first-1)/FPS;
        d.group(advance*40,0,()=>layouts[previous.layout](previous,last));
      });
      d.clip(0,0,split,960,draw);
      d.rect(split-12,138,12,629,d.grad(split-12,0,split,0,[[0,d.rgba(d.C.red,0)],[1,d.rgba(d.C.red,.25*(1-advance))]]));
    }else draw();
    bridge(previous,scene,p);
  }else{
    draw();
    if(next&&next.join!=='cut'&&remaining<span)bridge(scene,next,.5-remaining/(2*span));
  }
}

async function project(width,height,board=defaultStoryboard) {
  const {FPS,frames,timeline}=compile(board);
  const canvas=createCanvas(width,height), context=canvas.getContext('2d');
  await d.setup();
  return {canvas,draw(frame){
    if(!Number.isInteger(frame)||frame<0||frame>=frames)throw RangeError('Frame out of range');
    d.ctx(context);
    context.setTransform(width/540,0,0,height/960,0,0);
    d.backdrop(frame/FPS);
    paintFrame(frame,timeline,FPS);
  }};
}
module.exports={project,compile,...compile(defaultStoryboard)};
