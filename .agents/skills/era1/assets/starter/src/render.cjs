const {spawn}=require('node:child_process');
const {resolve,join}=require('node:path');
const {access,mkdir,writeFile,rename,rm}=require('node:fs/promises');
const {once}=require('node:events');
const {project,FPS,frames,coverFrame,audio,exportName}=require('./commercial.cjs');

const base=exportName;
const root=resolve(__dirname,'..');
const output=join(root,'exports');
const media={
  preview:{width:432,height:768,name:base+'-Preview.mp4',crf:20,preset:'veryfast'},
  final:{width:1080,height:1920,name:base+'-Final-1080x1920-'+FPS+'fps.mp4',crf:17,preset:'veryfast'}
};

async function render(mode){
  const ffmpeg=process.env.ERA_FFMPEG||'ffmpeg';
  await mkdir(output,{recursive:true});
  if(mode==='cover'){
    const {canvas,draw}=await project(1080,1920);
    draw(coverFrame);
    await writeFile(join(output,base+'-Cover.png'),await canvas.encode('png'));
    return;
  }
  if(!media[mode])throw new Error('Usage: node src/render.cjs preview|final|cover');
  const {width,height,name,crf,preset}=media[mode];
  const temp=join(output,name.replace('.mp4','.partial.mp4'));
  const {canvas,draw}=await project(width,height);
  const audioFile=audio?resolve(root,audio):null;
  if(audioFile)await access(audioFile);
  const time=(frames/FPS).toFixed(9);
  const encoder=spawn(ffmpeg,[
    '-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba',
    '-video_size',width+'x'+height,'-framerate',String(FPS),'-i','pipe:0',
    ...(audioFile?['-i',audioFile]:[]),'-map','0:v:0',
    '-c:v','libx264','-crf',String(crf),'-preset',preset,'-threads','8','-pix_fmt','yuv420p',
    '-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    ...(audioFile?['-map','1:a:0','-af','apad','-c:a','aac','-b:a','256k','-ar','48000','-ac','2']:['-an']),
    '-t',time,'-movflags','+faststart',temp
  ],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  const done=once(encoder,'close');
  done.catch(()=>{});
  const streamError=once(encoder.stdin,'error');
  streamError.catch(()=>{});
  try{
    for(let frame=0;frame<frames;frame++){
      draw(frame);
      if(!encoder.stdin.write(canvas.data()))await Promise.race([once(encoder.stdin,'drain'),done.then(([code])=>{throw Error('FFmpeg exited early ('+code+')')})]);
      if(frame%300===299)console.log(mode+' '+(frame+1)+'/'+frames+' frames');
    }
    encoder.stdin.end();
    const [code]=await done;
    if(code!==0)throw Error('FFmpeg exited with code '+code);
    await rename(temp,join(output,name));
  }catch(err){
    encoder.stdin.destroy();
    encoder.kill();
    await done.catch(()=>{});
    await rm(temp,{force:true}).catch(()=>{});
    throw err;
  }
}
render(process.argv[2]).catch(err=>{console.error(err);process.exitCode=1});

