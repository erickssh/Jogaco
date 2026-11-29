// Ground contact is independent of the visible upper silhouette. Coordinates
// below refer to the artwork, with (0,0) at the top left. Heights are fractions
// of the displayed sprite height, projected along the common world-space sun.
function coastFoot(w,h,points,height){
  return structureShadowPath([points.map(([u,v,z=height])=>[u*w,v*h,z*h])]);
}
function coastToeShadow(pixels,sw,sh,w,h,lift,minY){
  const path=new Path2D();let previous=null;
  for(let u=0;u<sw;u++){
    let foot=sh-1,head=0;
    while(foot>=0 && pixels[(foot*sw+u)*4+3]<120)foot--;
    if(foot<minY*sh){previous=null;continue;}
    while(head<foot && pixels[(head*sw+u)*4+3]<120)head++;
    const x=u*w/sw,y=(foot+.5)*h/sh;
    // An end post or curved corner can have a narrow visible cross-section
    // and still stand above the ground, right up to its outside edge.
    const reach=h*lift*(.45+.55*(foot-head)/sh);
    const next={x,y,tx:x+reach*SUN_SHADOW.x,ty:y+reach*SUN_SHADOW.y};
    if(previous){
      path.moveTo(previous.x,previous.y-1);path.lineTo(x,y-1);
      path.lineTo(next.tx,next.ty);path.lineTo(previous.tx,previous.ty);path.closePath();
    }
    previous=next;
  }
  return path;
}
function coastPebbleShadow(pixels,sw,sh,w,h,lift){
  // Separate vertical runs keep daylight between individual pebbles. A rock
  // farther back in the same column gets its own short contact on the bottom.
  const path=new Path2D(),step=w/sw;
  for(let x=0;x<sw;x++)for(let y=0;y<sh;){
    while(y<sh && pixels[4*(y*sw+x)+3]<120)y++;
    const top=y;
    while(y<sh && pixels[4*(y*sw+x)+3]>=120)y++;
    if(y===top)break;
    if(y-top<3)continue;
    const start=x*step,base=(y-.5)*h/sh,reach=h*(.023+lift*(y-top)/sh);
    const dx=reach*SUN_SHADOW.x,dy=reach*SUN_SHADOW.y;
    path.moveTo(start,base-1);path.lineTo(start+step+.4,base-1);
    path.lineTo(start+step+.4+dx,base+dy);path.lineTo(start+dx,base+dy);path.closePath();
  }
  return path;
}
function coastProjectedTop(brush,silhouette,root,reach,lateral){
  const w=silhouette.width,h=silhouette.height;
  brush.save();brush.translate(w*root[0],h*root[1]);
  brush.transform(lateral,0,-reach*SUN_SHADOW.x,-reach*SUN_SHADOW.y,0,0);
  brush.drawImage(silhouette,-w*root[0],-h*root[1]);brush.restore();
}
const perchFoot=[[.013,.91,.09],[.087,.79,.16],[.26,.72,.26],[.59,.72,.46],
  [.77,.79,.50],[.84,.87,.30],[.835,.936,.29],[.67,.953,.4],
  [.47,.981,.34],[.30,.969,.22],[.17,.976,.14],[.056,.951,.10]];
const archFeet=[
  [[.009,.839],[.069,.693],[.24,.697],[.35,.755],[.416,.873],[.324,.90],[.19,.984],[.07,.969],[.022,.933]],
  [[.591,.741],[.695,.64],[.875,.624],[.964,.69],[.994,.797],[.938,.919],[.84,.981],[.713,.964],[.695,.873],[.592,.795]]
];
function coastPropCast(sprite,index){
  const w=sprite.im.width,h=sprite.im.height;
  const canvas=document.createElement('canvas');canvas.width=w+h;canvas.height=h*2;
  const c=canvas.getContext('2d');c.fillStyle='#273b42';
  if(isCoastTree(index)){
    const root=coastTreeRoot(index);
    coastProjectedTop(c,sprite.shadow,root,.43,.83);
    c.beginPath();c.ellipse(w*root[0],h*root[1],w*.066,h*.023,.08,0,Math.PI*2);c.fill();
  }else if(index===13){
    // Nothing springs from the underside of the overhang. Its top and the
    // bird land beyond the base, low on the ground plane.
    c.fill(coastFoot(w,h,perchFoot,0));
    coastProjectedTop(c,sprite.shadow,[.43,.936],.50,.85);
  }else if(index===2){
    for(const foot of archFeet)c.fill(coastFoot(w,h,foot,.20));
    coastProjectedTop(c,sprite.shadow,[.52,.87],.46,.90);
  }else if([5,11,15].includes(index)){
    coastProjectedTop(c,sprite.shadow,[.48,.89],.34,.92);
    c.beginPath();c.ellipse(w*.50,h*.88,w*.27,h*.085,0,0,Math.PI*2);c.fill();
  }else{
    const data=sprite.im.getContext('2d').getImageData(0,0,w,h).data;
    if(index===7 || index===18)c.fill(coastPebbleShadow(data,w,h,w,h,.24));
    else{
      const lift=[.48,.23,0,.28,0,0,.30,0,.64,.34,.47,0,.23,0,.35,0,0,.37,0,.44][index];
      c.fill(coastToeShadow(data,w,h,w,h,lift,.50));
      if(index===8)coastProjectedTop(c,sprite.shadow,[.5,.925],.59,.87);
    }
  }
  return canvas;
}
function coastVenueCast(part,pixels,sw,sh){
  const {art,w,h,lift}=part;
  if(art==='quay'){
    // Trace the curved hull from its leftmost support. Sweep the full rounded
    // edge and its low front sill together; the flagpoles are not the footing.
    const hull=[[.006,.713,.17],[.007,.647,.17],[.026,.515,.19],[.064,.385,.22],
      [.935,.385,.22],[.975,.518,.20],[.995,.665,.18],[.997,.755,.18],
      [.982,.859,.18],[.958,.922,.18],[.92,.962,.18],[.08,.962,.18],
      [.052,.944,.18],[.033,.918,.18],[.017,.871,.18],[.008,.812,.18]];
    const cast=coastFoot(w,h,hull,lift);
    // The low curved skirt is continuous from the outermost left plank to
    // the front sill. Join its shallow toe to the projection of the deck.
    const skirt=new Path2D();
    skirt.moveTo(.006*w,.716*h);
    skirt.lineTo(.14*w,.84*h);skirt.lineTo(.15*w,1.135*h);skirt.lineTo(.099*w,1.141*h);
    skirt.bezierCurveTo(.066*w,1.134*h,.043*w,1.075*h,.024*w,.985*h);
    skirt.bezierCurveTo(.008*w,.909*h,.004*w,.816*h,.006*w,.716*h);skirt.closePath();
    cast.addPath(skirt);return cast;
  }
  if(art==='press'){
    // A tripod head and the lens are raised; only the actual deck supports
    // are rooted. The modest deck height determines its cast.
    const deck=coastFoot(w,h,[[.125,.707],[.232,.793],[.413,.875],[.582,.946],
      [.826,.941],[.938,.834],[.984,.697],[.85,.649],[.21,.605]],.19);
    const tripod=coastFoot(w,h,[[.17,.64],[.42,.665],[.37,.787]],.25);
    deck.addPath(tripod);
    deck.addPath(structureShadowPath([],0,[[[.016*w,.65*h,.34*h],[.36*w,.65*h,.34*h],[.36*w,.70*h,.34*h],[.016*w,.70*h,.34*h]]]));
    return deck;
  }
  const cast=coastToeShadow(pixels,sw,sh,w,h,lift,
    art==='amphitheatre'?.43:art==='weather'?.73:art==='signals'?.65:.50);
  if(art==='weather' || art==='signals'){
    const x=art==='weather'?.41:.066,y=art==='weather'?.70:.824;
    cast.addPath(coastFoot(w,h,[[x-.017,y-.021],[x+.018,y-.021],[x+.018,y],[x-.017,y]],.57));
  }
  if(art==='lifeboat'){
    const base=[[.048,.72,.13],[.41,.60,.20],[.84,.65,.18],[.84,.77,.14],
      [.67,.89,.14],[.38,.922,.14],[.35,.85,.14],[.048,.85,.13]];
    cast.addPath(coastFoot(w,h,base,lift));
  }
  return cast;
}

