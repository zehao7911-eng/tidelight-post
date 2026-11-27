import {Item} from './Level';
type C=CanvasRenderingContext2D;
type Point=[number,number];
const drawerPanel:Point[]=[[281,522],[344,542],[344,572],[281,551]];
const dx=-41,dy=29;
const drawerFront=drawerPanel.map(([x,y])=>[x+dx,y+dy] as Point);
function outline(c:C,points:Point[]){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function fill(c:C,points:Point[],paint:string,edge=''){outline(c,points);c.fillStyle=paint;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke()}}
function ellipse(c:C,x:number,y:number,rx:number,ry:number,paint:string){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=paint;c.fill();
}
export function drawFixtureBase(c:C){
 // The drawer runners follow the depth direction of the original painted cabinet.
 fill(c,drawerPanel,'#654025');
 fill(c,[[281,522],[344,542],[303,571],[240,551]],'#bf824e','#86512e');
 fill(c,[[281,522],[344,542],[344,551],[281,531]],'#925b34');
 fill(c,[[281,531],[338,548],[302,570],[246,550]],'#ddaa71');
 fill(c,[[344,542],[344,565],[303,594],[303,571]],'#bd7e48','#89552f');
 fill(c,[[344,540],[347,542],[305,573],[302,571]],'#e8b979','#a57643');
 fill(c,[[281,521],[284,523],[243,552],[240,550]],'#eec288','#a57643');
 // A stable base and a dark, open ellipse make the depth of the pen pot legible.
 ellipse(c,351,487,15,4,'#885c3b60');ellipse(c,351,464,12,4.6,'#a66c43');
 ellipse(c,351,464,10.2,3.2,'#4c5143');
}
function cupPath(){const p=new Path2D();p.moveTo(339,464);p.bezierCurveTo(340,469,361,469,363,464);
 p.lineTo(361,483);p.bezierCurveTo(358,489,344,488,341,483);p.closePath();return p}
// Apertures trace the inner edges in room.jpg, in the 420 x 840 game coordinates.
function region(vertices:Point[]):Path2D {
 const p=new Path2D();vertices.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;
}
const shelfOpenings:Record<number,Path2D>={
  14:new Path2D('M321 333 Q322 317 341 308 L390 311 L391 341 L321 336 Z'),
  16:region([[212,359],[236,362],[236,382],[212,379]]),
  8:region([[242,364],[273,367],[273,387],[242,383]]),
  18:region([[357,378],[390,382],[390,404],[357,400]])
};
const drawerInterior=region([[244,549],[282,523],[341,542],[302,568]]);
const arm=new Path2D('M7 566 Q11 560 18 565 C25 572 40 577 55 583 Q69 588 70 599 L70 608 Q71 613 67 615 C65 626 70 635 71 643 L58 650 C56 635 53 626 54 615 L53 605 Q50 598 38 595 L18 587 Q11 585 9 582 Z');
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
 c.save();const glaze=c.createLinearGradient(339,0,363,0);
 glaze.addColorStop(0,'#497764');glaze.addColorStop(.28,'#a6c3a0');glaze.addColorStop(.55,'#80a68c');glaze.addColorStop(1,'#48776a');
 c.fillStyle=glaze;c.fill(penPot);c.strokeStyle='#705b40';c.lineWidth=.8;c.stroke(penPot);
 c.beginPath();c.moveTo(340,466);c.bezierCurveTo(346,470,358,470,362,466);c.strokeStyle='#f4d59d';c.lineWidth=1.7;c.stroke();
 c.beginPath();c.moveTo(344,470);c.quadraticCurveTo(343,476,345,481);c.strokeStyle='#d3dfb9';c.lineWidth=1.2;c.stroke();
 c.save();outline(c,drawerFront);c.clip();c.drawImage(room,dx,dy,420,840);c.restore();
 c.beginPath();c.moveTo(240,551);c.lineTo(303,571);c.strokeStyle='#f4c68e';c.lineWidth=2;c.stroke();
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

