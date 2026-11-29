// Art direction for Basalt Coast. All coordinates are in the map's orientation:
// rotating the road must not rotate the sun, a roof or a photographer's face.
const coastVenueAtlas=new Image();
if(basalt)coastVenueAtlas.src='./basalto-instalacoes.webp?v=1';

const coastVenueFrames={
  quay:[4,4,1765,357], amphitheatre:[4,369,902,485], workshop:[914,369,610,401],
  lifeboat:[4,862,581,549], press:[593,862,360,402], signals:[961,862,260,394],
  pickup:[1229,862,148,253], quad:[1385,862,120,157], weather:[1513,862,238,313],
  trolley:[4,1419,105,135]
};
// x/y refer to the centre of each cutout. Lift projects each column of the
// silhouette from its own point of ground contact (including the dinghy wheels).
const coastSites={
  finish:[{art:'quay',x:0,y:0,w:582,h:155,lift:.22}],
  terrace:[{art:'amphitheatre',x:0,y:0,w:256,h:154,lift:.24}],
  pits:[
    {art:'workshop',x:-28,y:13,w:224,h:139,lift:.28},
    {art:'pickup',x:112,y:-30,w:32,h:55,lift:.13},
    {art:'trolley',x:104,y:35,w:23,h:30,lift:.16}
  ],
  rescue:[
    {art:'lifeboat',x:-23,y:-10,w:154,h:140,lift:.10},
    {art:'quad',x:76,y:48,w:24,h:32,lift:.14}
  ],
  broadcast:[{art:'press',x:0,y:0,w:93,h:104,lift:.32}],
  signals:[{art:'signals',x:0,y:-3,w:58,h:80,lift:.37}],
  weather:[{art:'weather',x:-2,y:0,w:50,h:65,lift:.36}]
};
const coastSiteSprites=new Map();

function coastPressLens(site){
  const [p]=coastSites.broadcast;
  // Measured on the illustrated rim, not the centre of the telephoto barrel.
  return {x:site.x+p.x+p.w*(7/537-.5),y:site.y+p.y+p.h*(171/599-.5)};
}
function overlapsCoastSite(x,y,prop){
  return raceFacilities.some(site=>coastSites[site.coastRole].some(p=>
    Math.abs(x-site.x-p.x)<(p.w+prop.w)/2+7 && Math.abs(y-prop.h/2-site.y-p.y)<(p.h+prop.h)/2+7));
}
function prepareCoastSiteArt(){
  if(!coastVenueAtlas.naturalWidth)return;
  for(const parts of Object.values(coastSites)){
    for(const p of parts){
      const [sx,sy,sw,sh]=coastVenueFrames[p.art];
      const density=Math.min(3.3,sw/p.w),ink=.9;
      const sprite=document.createElement('canvas');
      sprite.width=Math.ceil((p.w+4)*density);sprite.height=Math.ceil((p.h+4)*density);
      const brush=sprite.getContext('2d');
      brush.setTransform(density,0,0,density,2*density,2*density);
      brush.imageSmoothingQuality='high';
      const mask=document.createElement('canvas');mask.width=sw;mask.height=sh;
      const m=mask.getContext('2d',{willReadFrequently:true});
      m.drawImage(coastVenueAtlas,sx,sy,sw,sh,0,0,sw,sh);
      const pixels=m.getImageData(0,0,sw,sh).data;
      m.globalCompositeOperation='source-in';m.fillStyle='#374346';m.fillRect(0,0,sw,sh);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;brush.drawImage(mask,ink*Math.cos(a),ink*Math.sin(a),p.w,p.h);
      }
      brush.drawImage(coastVenueAtlas,sx,sy,sw,sh,0,0,p.w,p.h);

      // Build one connected cast per piece, with a short reach for the deck
      // and the vehicles and a taller profile at the mast and lantern.
      const cast=new Path2D();let previous=null;
      for(let u=0;u<sw;u+=2){
        let top=0,foot=sh-1;
        while(top<sh && pixels[4*(top*sw+u)+3]<132)top++;
        while(foot>=top && pixels[4*(foot*sw+u)+3]<132)foot--;
        if(top>=foot){previous=null;continue;}
        const x=u*p.w/sw,y=foot*p.h/sh;
        const lift=(foot-top)*p.h/sh*p.lift;
        const tx=x+SUN_SHADOW.x*lift,ty=y+SUN_SHADOW.y*lift;
        if(previous){
          cast.moveTo(previous.x,previous.y-1);cast.lineTo(x,y-1);
          cast.lineTo(tx,ty);cast.lineTo(previous.tx,previous.ty);cast.closePath();
        }
        previous={x,y,tx,ty};
      }
      if(p.art==='lifeboat'){
        // The boat sits in front of the taller watch house. It casts only the
        // short trolley shadow; the house projects from its own stone footing.
        const foot=[[.048,.72,18],[.41,.60,28],[.84,.65,25],[.84,.77,20],
          [.67,.89,19],[.38,.922,19],[.35,.85,20],[.048,.85,17]];
        cast.addPath(structureShadowPath([foot.map(([u,v,height])=>[u*p.w,v*p.h,height])]));
      }
      coastSiteSprites.set(p.art,{sprite,cast,density});
    }
  }
}
function paintCoastSite(ctx,site,shadow=false){
  if(!coastSiteSprites.size)return;
  const pieces=coastSites[site.coastRole??'finish'];
  ctx.save();ctx.translate(site.x,site.y);
  for(const p of pieces){
    const {sprite,cast,density}=coastSiteSprites.get(p.art);
    ctx.save();ctx.translate(p.x-p.w/2,p.y-p.h/2);
    if(shadow){ctx.fillStyle='rgba(35,54,57,.34)';ctx.fill(cast);}
    else ctx.drawImage(sprite,-2,-2,sprite.width/density,sprite.height/density);
    ctx.restore();
  }
  ctx.restore();
}
function coastServiceEntry(site,side){
  // Mouths in world coordinates, inside the paved area. Service routes use
  // the local axes of the circuit so their far ends still meet the road.
  const x=site.kind==='pits'?-side*120:74,y=site.kind==='pits'?-63:9;
  const cos=Math.cos(site.angle),sin=Math.sin(site.angle);
  return [x*cos+y*sin,-x*sin+y*cos];
}
function paintCoastalApron(ctx,f){
  const rescue=f.kind==='rescue';
  const points=rescue?[[-90,-75],[-39,-89],[49,-82],[89,-53],[103,12],[99,60],[71,80],[35,83],[-66,74],[-95,45]]:
    [[-164,-57],[-143,-84],[113,-84],[158,-55],[159,62],[124,86],[-116,86],[-162,58]];
  ctx.save();ctx.translate(f.x,f.y);coastPath(ctx,points,true);
  ctx.fillStyle=rescue?'#a2a390':'#a4a698';ctx.fill();ctx.strokeStyle='#747e76';ctx.lineWidth=2.8;ctx.stroke();ctx.clip();
  const rng=coastRandom();
  if(rescue){
    for(let i=0;i<190;i++){
      const x=rng()*200-100,y=rng()*185-92;
      ctx.fillStyle=i%3?'#d1c7ad':'#818780';ctx.fillRect(x,y,1.5+rng()*2.7,1.3);
    }
  }else{
    // Long, staggered basalt paving stones under the boatwright's service yard.
    for(let row=-4;row<5;row++){
      for(let col=-4;col<5;col++){
        const x=col*49+(row&1)*24,y=row*21,tone=rng();
        siteRect(ctx,x,y,47.6,19.7,1.8,tone>.68?'#b2af9e':tone>.3?'#a9ab9f':'#a2a79c');
      }
    }
    siteLine(ctx,[[85,-66],[85,66]],'#747d79',4);
    for(let y=-63;y<=66;y+=5)siteLine(ctx,[[84,y],[86,y]],'#bdbaa7',1);
  }
  ctx.restore();
}
function paintCoastFacilityGround(ctx,site){
  if(site.kind==='pits'||site.kind==='rescue')paintCoastalApron(ctx,site);
  paintCoastSite(ctx,site,true);
}

// The functions below place spectators on the individual drawn benches.
// Positions for the curved stand are quadratic curves surveyed on the source art.
const coastBowlBenches=[
  [[630,472],[701,548],[848,576],4],[[936,600],[1041,623],[1150,585],4],
  [[550,522],[642,617],[811,653],5],[[913,677],[1065,705],[1200,649],5],
  [[510,590],[611,684],[784,736],5],[[890,757],[1066,790],[1240,706],6]
];
function coastSpectators(site){
  const seats=[];
  if(site===finishStand){
    const {w,h}=coastSites.finish[0];
    for(let row=0;row<3;row++){
      for(const [block,start] of [.112,.547].entries())for(let i=0;i<14;i++){
        const u=start+.345*i/13,v=[.318,.481,.650][row];
        seats.push({x:(u-.5)*w,y:(v-.5)*h-1.2,angle:0,row,col:i+block*14});
      }
    }
  }else{
    const {w,h}=coastSites.terrace[0];
    for(const [part,[a,b,c,count]] of coastBowlBenches.entries()){
      for(let i=0;i<count;i++){
        const t=(i+.4)/(count-.2),s=1-t;
        const x=((s*s*a[0]+2*s*t*b[0]+t*t*c[0]-421)/902-.5)*w;
        const y=((s*s*a[1]+2*s*t*b[1]+t*t*c[1]-400)/485-.5)*h;
        const angle=Math.atan2(site.gate.y-site.y-y,site.gate.x-site.x-x)-Math.PI/2;
        seats.push({x,y,angle,row:Math.floor(part/2),col:(part%2)*6+i});
      }
    }
  }
  return seats.sort((a,b)=>a.y-b.y);
}
const coastAudience=new Map();
function coastAudienceLayer(site){
  const {w,h}=coastSites[site.coastRole??'finish'][0],width=w+32,height=h+32;
  const pixels=document.createElement('canvas');pixels.width=width*2;pixels.height=height*2;
  return {pixels,width,height,seats:coastSpectators(site),tick:null,age:null};
}
function paintCoastStand(ctx,site,motion,stand){
  if(!coastSiteSprites.size)return;
  paintCoastSite(ctx,site);
  if(!stand)return;
  let layer=coastAudience.get(site);
  if(!layer){layer=coastAudienceLayer(site);coastAudience.set(site,layer);}
  const tick=Math.floor(motion.clock*(motion.age<0?18:36));
  if(layer.tick!==tick || (motion.clock===0 && layer.age!==motion.age)){
    const fans=layer.pixels.getContext('2d');
    fans.resetTransform();fans.clearRect(0,0,layer.pixels.width,layer.pixels.height);
    fans.setTransform(2,0,0,2,layer.width,layer.height);
    for(const seat of layer.seats){
      fans.save();fans.translate(seat.x,seat.y);fans.rotate(seat.angle);
      paintTerraceFan(fans,stand,seat.row,seat.col,0,0,motion);fans.restore();
    }
    layer.tick=tick;layer.age=motion.age;
  }
  ctx.drawImage(layer.pixels,site.x-layer.width/2,site.y-layer.height/2,layer.width,layer.height);
}
function prepareCoastSupporters(){
  const people=[
    {shirt:'#dfad4f',skin:'#b97851',hat:'#365265',trim:'#76949a',claps:true},
    {shirt:'#37556b',skin:'#e1b493',hat:'#ebdcc1',trim:'#9b5146',claps:false},
    {shirt:'#59837e',skin:'#8c5d47',hat:'#b35643',trim:'#e8bb89',claps:true},
    {shirt:'#cf7554',skin:'#e3ad7b',hat:'#47716d',trim:'#9eb3a0',claps:false},
    {shirt:'#ddd0b2',skin:'#c99a74',hat:'#bea051',trim:'#eee0ae',claps:true}
  ];
  const heads=people.map((fan,i)=>{
    const pic=document.createElement('canvas');pic.width=pic.height=64;
    const p=pic.getContext('2d');p.setTransform(2,0,0,2,32,32);
    roundedShape(p,0,1.5,10.5,10.4,'#423d35');
    roundedShape(p,0,3.1,9.3,8.1,fan.skin);
    roundedShape(p,.3,10.7,1.8,2.3,fan.skin);
    roundedShape(p,0,-1.1,10.9,9.3,'#394347');
    roundedShape(p,-.3,-1.8,9.9,8.4,fan.hat);
    if(i%2===0){
      for(const x of [-5,0,5])siteLine(p,[[x*.55,-8],[x,-5],[x*1.15,.2]],fan.trim,.85);
      siteRect(p,-9.2,1,18.4,3.9,1.8,fan.trim);
    }else{
      siteLine(p,[[-8,1.5],[-3,3],[3,3.4],[8,1.8]],fan.trim,2.2);
      roundedShape(p,.5,5.1,7.2,2.5,'#3d4d51');
    }
    return pic;
  });
  return {heads,people};
}
