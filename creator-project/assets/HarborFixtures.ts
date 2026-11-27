import {Item} from './Level';
type C=CanvasRenderingContext2D;
type Point=[number,number];
const drawerPanel:Point[]=[[270,529],[357,554],[357,576],[270,552]];
const dx=-28,dy=24;
const drawerFront=drawerPanel.map(([x,y])=>[x+dx,y+dy] as Point);
function outline(c:C,points:Point[]){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function fill(c:C,points:Point[],paint:string,edge=''){outline(c,points);c.fillStyle=paint;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke()}}
function ellipse(c:C,x:number,y:number,rx:number,ry:number,paint:string){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=paint;c.fill();
}
export function drawFixtureBase(c:C){
 // The drawer runners follow the depth direction of the original painted cabinet.
 fill(c,drawerPanel,'#725744');
 fill(c,[[270,529],[357,554],[329,578],[242,553]],'#c58e63','#765642');
 fill(c,[[270,529],[357,554],[357,563],[270,538]],'#ac825d');
 fill(c,[[270,537],[350,560],[327,576],[248,553]],'#eecba0');
 fill(c,[[357,554],[357,576],[329,600],[329,578]],'#bd906b','#765642');
 fill(c,[[357,553],[359,554],[331,579],[328,578]],'#f9dda8','#946d49');
 fill(c,[[269,529],[272,529],[244,554],[241,553]],'#f9dda8','#946d49');
 // A stable base and a dark, open ellipse make the depth of the pen pot legible.
 ellipse(c,351,494,14,3,'#885c3b49');ellipse(c,351,471,12,4.6,'#795943');
 ellipse(c,351,471,10.2,3.2,'#544c48');
}
function cupPath(){return new Path2D('M339 471 C340 476 361 476 363 471 L361 490 C358 496 344 495 341 490 Z')}
// Apertures trace the inner edges in room.jpg, in the 420 x 840 game coordinates.
function region(vertices:Point[]):Path2D {
 const p=new Path2D();vertices.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;
}
const shelfOpenings:Record<number,Path2D>={
  14:region([[361,353],[369,332],[381,326],[399,330],[392,348],[390,372],[361,366]]),
  16:region([[278,392],[284,375],[294,365],[322,369],[315,390],[312,408],[278,402]]),
  8:region([[318,404],[323,383],[335,373],[358,378],[352,394],[350,416],[317,408]]),
  18:region([[356,408],[361,389],[372,384],[391,387],[386,427],[355,419]])
};
const drawerInterior=region([[242,553],[270,530],[356,554],[329,577]]);
const arm=new Path2D('M25 575 Q26 566 37 571 Q52 575 62 585 Q68 588 68 600 L68 627 L75 631 L75 636 L56 640 Q54 625 53 612 L52 599 Q35 594 28 585 Z');
const penPot=cupPath();
function minus(foreground:Path2D):Path2D {
 const path=new Path2D();path.rect(-100,-100,620,1040);path.addPath(foreground);return path;
}
const inFrontOfChair=minus(arm),inPot=minus(penPot);
function visibleArea(it:Item):Path2D|undefined {
 if(it.station==='seat'||it.station==='back')return inFrontOfChair;
 if(it.station==='drawer')return drawerInterior;
 if(it.station==='cup')return inPot;
 return shelfOpenings[it.id];
}
export function clipToFurniture(c:C,it:Item) {
 const path=visibleArea(it);if(path)c.clip(path,'evenodd');
}
export function hiddenByFixture(c:C,it:Item,x:number,y:number) {
 const path=visibleArea(it);if(!path)return false;
 c.save();c.resetTransform();const visible=c.isPointInPath(path,x,y,'evenodd');c.restore();return !visible;
}

export function drawFixtureFront(c:C,room:HTMLCanvasElement){
 c.save();
 c.fillStyle='#94bcb0';c.fill(penPot);c.strokeStyle='#795943';c.lineWidth=1.1;c.stroke(penPot);
 c.beginPath();c.moveTo(340,473);c.bezierCurveTo(346,477,358,477,362,473);c.strokeStyle='#f9dda4';c.lineWidth=1.7;c.stroke();
 c.beginPath();c.moveTo(344,477);c.quadraticCurveTo(343,483,345,488);c.strokeStyle='#d9e9c2';c.lineWidth=1.2;c.stroke();
 ellipse(c,353,485,2.5,2.5,'#f9d89a');
 c.save();outline(c,drawerFront);c.clip();c.drawImage(room,dx,dy,420,840);c.restore();
 c.beginPath();c.moveTo(242,553);c.lineTo(329,578);c.strokeStyle='#f4ce96';c.lineWidth=1.8;c.stroke();
 c.restore();
}
// In-room art can rest flat, stand upright, or hang. Inventory art retains its readable shape.
export function restingSprite(it:Item,source:HTMLCanvasElement){
 const surface=document.createElement('canvas');surface.width=192;surface.height=160;
 const c=surface.getContext('2d')!;
 if(it.id===4){
  // Compress the turn over the backrest and lengthen the two hanging tails.
  const split=68,cap=30;
  c.drawImage(source,0,0,192,split,10,1,174,cap);
  for(let y=split;y<160;y++){
   const t=(y-split)/(160-split),offset=9*t*t;
   c.drawImage(source,0,y,192,1,10+offset,cap+(159-cap)*t,174-offset,(159-cap)/(160-split)+.35);
  }
 }else{
  const shade=it.station==='upper'?.095:it.station==='cubby'?.16:it.station==='drawer'?.10:0;
  c.drawImage(source,0,0);if(shade){c.globalCompositeOperation='source-atop';
   const g=c.createLinearGradient(0,0,90,145);g.addColorStop(0,'rgba(87,63,47,'+shade+')');g.addColorStop(1,'rgba(156,99,41,.025)');c.fillStyle=g;c.fillRect(0,0,192,160)}
 }
 return surface;
}
export function pose(it:Item):[number,number,number]{
 if(it.id===4)return [1.02,1.72,-.10];
 if(it.id===5)return [1.10,.72,.08];
 if(it.id===18||it.id===16||it.id===8)return [1,.83,.05];
 if(it.station==='plate')return [1,.75,.08];
 if(it.station==='write'||it.station==='drawer'||it.id===3||it.id===6)return [1,.74,.12];
 return [1,1,0];
}

