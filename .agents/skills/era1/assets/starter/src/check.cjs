const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {project,compile,frames,timeline}=require('./commercial.cjs');
const board=require('../storyboard.json');

async function check(){
  const {canvas,draw}=await project(270,480);
  const hash=frame=>{
    draw(frame);
    return createHash('sha256').update(canvas.data()).digest('hex');
  };
  for(const scene of timeline){
    const middle=Math.floor((scene.first+scene.end)/2);
    const sample=hash(middle);
    hash(scene.first);
    hash(scene.end-1);
    assert.equal(hash(middle),sample,'Rendering reordered frames changed '+scene.id);
  }
  assert.equal(timeline.at(-1).end,frames);
  assert.throws(()=>draw(frames),RangeError);
  assert.throws(()=>compile({...board,scenes:[board.scenes[0],board.scenes[0]]}),/Duplicate scene id/);
  console.log(timeline.length+' scenes and '+frames+' deterministic frames. Boundary and cover configuration valid.');
}
check().catch(error=>{console.error(error);process.exitCode=1});
