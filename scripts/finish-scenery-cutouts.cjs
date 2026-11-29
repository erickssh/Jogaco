// Offline art export. Run with an original RGBA atlas, a JSON array of frame
// specifications, and a separate output .webp. Rectangles are source pixels;
// worldWidth is the painted width on the map. Ground is a piecewise-linear
// lower-envelope threshold in tight sprite coordinates. Only downward-facing
// edges below it meet the terrain. Optional roots limit it to trunk/foot spans.
// Example tree: [{"rect":[0,0,512,480],"worldWidth":94,"ground":0.82,"roots":[[0.35,0.61]]}]
// node scripts/finish-scenery-cutouts.cjs master.png frames.json paint.webp
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require(require.resolve('sharp', {paths: [require.resolve('next')]}));

function groundAt(points, u) {
  if (typeof points === 'number') return points;
  const i = points.findIndex(point => point[0] >= u);
  if (i < 0) return points.at(-1)[1];
  if (i === 0) return points[0][1];
  const [x,y] = points[i-1], [nextX,nextY] = points[i];
  return y + (nextY-y)*(u-x)/(nextX-x);
}

function finishFrame(source, output, stride, {rect,worldWidth,ground=.63,roots,contactOnly=false}) {
  const [left,top,w,h] = rect, pitch=w+2;
  const count=pitch*(h+2), distance=new Float32Array(count);
  const down=new Uint16Array(count);
  const pixel=(x,y)=>4*((top+y)*stride+left+x);
  let xMin=w,yMin=h,xMax=-1,yMax=-1;
  // Distance to the silhouette and to the next underside in this column.
  // Runs are independent, so one loose stone cannot hide the next one's foot.
  for(let x=0;x<w;x++) for(let y=h-1;y>=0;y--) {
    const i=(y+1)*pitch+x+1;
    if(source[pixel(x,y)+3]<80) continue;
    distance[i]=32768;down[i]=1+down[i+pitch];
    xMin=Math.min(xMin,x);xMax=Math.max(xMax,x);yMin=Math.min(yMin,y);yMax=Math.max(yMax,y);
  }
  if(xMax<xMin)return;
  for(let y=1;y<=h;y++) for(let x=1;x<=w;x++){
    const i=y*pitch+x;
    distance[i]=Math.min(distance[i],distance[i-1]+1,distance[i-pitch]+1,
      distance[i-pitch-1]+Math.SQRT2,distance[i-pitch+1]+Math.SQRT2);
  }
  for(let y=h;y>=1;y--) for(let x=w;x>=1;x--){
    const i=y*pitch+x;
    distance[i]=Math.min(distance[i],distance[i+1]+1,distance[i+pitch]+1,
      distance[i+pitch-1]+Math.SQRT2,distance[i+pitch+1]+Math.SQRT2);
  }
  const density=w/worldWidth;
  const rim=Math.max(.68,.78*density);
  const band=Math.min(17,Math.max(2.2,2.5*density));
  const inset=Math.ceil(band+1), neighbours=[-pitch,pitch,-1,1,-pitch-1,-pitch+1,pitch-1,pitch+1];
  for(let x=xMin;x<=xMax;x++){
    const u=(x-xMin+.5)/(1+xMax-xMin);
    const floor=yMin+groundAt(ground,u)*(1+yMax-yMin);
    const support=!roots || roots.some(([a,b])=>a<=u && u<=b);
    for(let y=yMin;y<=yMax;y++){
      const i=(y+1)*pitch+x+1,at=pixel(x,y),d=distance[i]-.5;
      if(d>=band || source[at+3]===0)continue;
      const touches=support && y+down[i]>=floor && down[i]<=band+1.5;
      if(contactOnly && !touches)continue;
      // Follow the inward normal, then borrow pigment from the same material,
      // just inside the artist's line. Narrow leaf tips and wires are retained.
      let j=i;
      for(let n=0;n<inset && distance[j]<band+1;n++){
        let best=j;
        for(const k of neighbours){if(distance[j+k]>distance[best])best=j+k;}
        if(best===j)break;
        j=best;
      }
      if(j===i || distance[j]<Math.min(2,rim))continue;
      const inner=pixel(j%pitch-1,(j/pitch|0)-1);
      const fade=Math.min(1,(band-d)/Math.max(1,band*.42));
      const line=touches?0:Math.max(0,Math.min(1,rim+.5-d));
      // Keep texture and side-face shading. Where thick old ink occupied the
      // material, restore the sampled colour; never bleach the entire base.
      for(let c=0;c<3;c++){
        const material=Math.max(source[at+c],source[inner+c]);
        const restored=material*(1-.34*line);
        output[at+c]=Math.round(source[at+c]+(restored-source[at+c])*fade);
      }
    }
  }
}

async function exportAtlas(input,frames,output,lossless=false){
  if(path.resolve(input)===path.resolve(output))throw new Error('Use a separate output path to preserve the master.');
  const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const result=Buffer.from(data);
  for(const frame of frames){
    const [x,y,w,h]=frame.rect;
    if(!frame.rect.every(Number.isInteger) || x<0 || y<0 || w<1 || h<1 ||
      x+w>info.width || y+h>info.height || !(frame.worldWidth>0))throw new Error('Invalid scenery frame: '+JSON.stringify(frame));
    finishFrame(data,result,info.width,frame);
  }
  await sharp(result,{raw:{width:info.width,height:info.height,channels:4}})
    .webp({quality:96,alphaQuality:100,effort:5,lossless}).toFile(output);
}
if(require.main===module){
  const [input,manifest,output]=process.argv.slice(2);
  fs.readFile(manifest,'utf8').then(json=>exportAtlas(input,JSON.parse(json),output,process.argv.includes('--lossless')))
    .catch(err=>{console.error(err);process.exitCode=1;});
}
module.exports={exportAtlas};
