import { ImageAsset, resources } from 'cc';
import type { Item } from './Level';
import type { RoomDefinition, RoomArt } from './Campaign';
import { lowerHulls } from './LateMetrics';

// The anchor is a contact point on the finished background. The digits run from the
// back/bottom object towards the player. Each room uses its own order of categories.
type Pile = [surface:string, x:number, y:number, categories:string, near?:number];
type LateDesign = {
 id:number; title:string; brief:string; categories:string[]; sprite:number[];
 names:string[][]; piles:Pile[]; queues:number[][]; gates?:[number,number][]; pairs?:[number,number][];
};

const designs:LateDesign[]=[
 {
  id:7,title:'Pilot Archives',brief:'Find the matching keys. One seal may hide the key to the next.',
  categories:['Letters','Keys','Logbooks','Charts','Ink','Seals'],sprite:[1,0,2,3,4,5],
  names:[['Wax-Sealed Letter','Blue-Tied Letters'],['Brass Archive Key','Star Archive Key'],['Green Watch Log','Pilot Logbook'],['Lighthouse Chart','Folding Sea Chart'],['Azure Ink','Emerald Ink'],['Beech Seal','Brass Wave Seal']],
  piles:[
   ['on the left corner of the sorting table',139,543,'201',.79],['on the far side of the sorting table',196,521,'403',.82],['in the middle of the sorting table',225,549,'201',.81],
   ['on the right corner of the sorting table',281,554,'35',.79],['on the near left edge of the sorting table',178,564,'24',.78],['on the near edge of the sorting table',238,586,'01',.77],
   ['on the left card cabinet',59,561,'05',.66],['on the right card cabinet',370,567,'31',.68],
   ['on the left storage box by the rug',33,642,'204',.67],['on the document box by the rug',353,660,'35',.68],
   ['on the far left of the map rug',118,659,'21',.86],['on the far right of the map rug',266,686,'305',.84],
   ['on the near left of the map rug',161,696,'24',.86],['near the compass rose on the rug',219,720,'315',.84]
  ],queues:[[2,4],[3,5]],gates:[[14,2],[7,14],[27,18],[24,8]]
 },
 {
  id:8,title:'Blue Glaze Studio',brief:'Find the first piece shown on the order. Leave room for pottery that travels in pairs.',
  categories:['Teacups','Glazes','Bowls','Brushes','Jugs','Ribs'],sprite:[6,10,7,9,8,11],
  names:[['Blue Floral Teacup','Koi Teacup'],['Indigo Glaze','Ochre Glaze'],['Vine Bowl','Lotus Bowl'],['Fine Glaze Brush','Round Glaze Brush'],['Terracotta Jug','Celadon Jug'],['Beech Pottery Rib','Crescent Pottery Rib']],
  piles:[
   ['at the near end of the left workbench',41,518,'201',.73],['in the middle of the left workbench',87,500,'43',.73],['at the far end of the left workbench',146,475,'120',.70],
   ['at the far end of the right workbench',372,547,'23',.74],['in the middle of the right workbench',338,574,'105',.75],
   ['on the blue pottery stool',118,580,'50',.70],['at the near end of the right workbench',300,588,'41',.73],
   ['on the left side of the pottery wheel',179,556,'250',.70],['on the right side of the pottery wheel',226,555,'13',.67],
   ['on the tiles beside the flower pot',73,633,'410',.78],['on the tiles behind the drying bench',251,621,'25',.77],
   ['on the left side of the drying bench',115,654,'23',.72],['on the middle of the drying bench',182,657,'413',.71],['on the right side of the drying bench',244,657,'50',.72],
   ['in the wooden tray below the drying bench',170,713,'15',.74]
  ],queues:[[2,4],[3,5]],pairs:[[1,7],[10,26],[18,29]]
 },
 {
  id:9,title:'Weather Watch',brief:'Find the first item on each order, then switch between the two as you sort.',
  categories:['Compasses','Flags','Rulers','Scopes','Bells','Vanes','Keys'],sprite:[12,17,13,14,15,16,0],
  names:[['Marine Pocket Compass','Octagonal Compass'],['Signal Pennant','Checkered Reply Flag'],['Brass Folding Rule','Elm Square'],['Brass Spyglass','Sea Green Scope'],['Brass Watch Bell','Porcelain Watch Bell'],['Copper Arrow Vane','Rooster Vane'],['Cabinet Key','Star Watch Key']],
  piles:[
   ['on the left corner of the chart desk',133,550,'210',.74],['at the far left of the chart desk',173,538,'31',.72],['at the far right of the chart desk',227,522,'120',.72],
   ['on the right side of the chart desk',260,544,'46',.73],['at the near left edge of the chart desk',163,592,'105',.74],['at the near edge of the chart desk',213,586,'230',.74],
   ['at the right corner of the chart desk',277,565,'11',.70],['on the low bench at the left window',50,508,'06',.65],['on the bench by the binoculars',295,505,'13',.63],
   ['on the round stool by the chart desk',79,608,'20',.65],['on the back edge of the weather rug',221,665,'51',.78],['on the planks by the right desk leg',348,629,'44',.79],
   ['on the left side of the wooden floor',90,658,'236',.79],['on the left side of the blue rug',164,700,'05',.82],['on the right side of the wooden floor',283,676,'23',.82],
   ['on the near edge of the blue rug',239,719,'41',.82],['in the center of the watch desk',202,556,'4',.61]
  ],queues:[[2,4,6],[3,5]],gates:[[15,9],[27,19],[33,9]],pairs:[[1,4],[14,34]]
 },
 {
  id:10,title:'Lantern Regatta',brief:'Break the seals and collect the pairs. Each completed order lights a harbor lantern.',
  categories:['Lanterns','Ribbons','Boats','Fans','Drums','Holders','Keys'],sprite:[18,21,23,22,20,19,0],
  names:[['Red Tassel Lantern','Blue Palace Lantern'],['Teal Brocade Ribbon','Coral Satin Ribbon'],['Red-Edged Paper Boat','Jade Paper Boat'],['Plum Blossom Fan','Spring Blossom Fan'],['Wave Hand Drum','Rosewood Tambourine'],['Pine Candleholder','Rose Candleholder'],['Brass Lantern Key','Star Cabin Key']],
  piles:[
   ['on the left end of the service counter',108,517,'210',.67],['on the right end of the service counter',284,518,'31',.65],
   ['at the back of the left crafting table',80,580,'410',.76],['at the back of the right crafting table',327,585,'316',.76],
   ['on the far side of the left crafting table',39,604,'52',.72],['on the far side of the right crafting table',375,608,'20',.73],
   ['in the middle of the left crafting table',112,608,'410',.73],['in the middle of the right crafting table',277,612,'53',.75],
   ['at the near edge of the left crafting table',80,637,'216',.74],['at the near edge of the right crafting table',336,642,'103',.76],
   ['on the far end of the carp runner',197,590,'40',.79],['on the runner between the tables',207,627,'51',.79],
   ['on the lower part of the runner',191,666,'324',.80],['on the floor by the left table leg',140,700,'26',.79],
   ['at the near end of the runner',204,726,'350',.80],['on the floor by the right table leg',272,703,'41',.80]
  ],queues:[[2,4,6],[3,5]],gates:[[7,10],[19,22],[36,34]],pairs:[[1,4],[13,27],[21,37]]
 }
];

const flat=new Set([0,1,2,3,9,11,12,13,14,17,21,22,23]);
const nominalWidth=[43,60,65,67,43,44,49,66,51,50,53,53,58,61,58,47,53,62,55,44,57,56,67,58];
function restingScale(sprite:number,contactY:number){
 return flat.has(sprite)?(contactY<500?.76:.84):.96;
}
function contactHeight(graphic:number,width:number,angle:number,verticalScale:number){
 const hull=lowerHulls[graphic],sin=Math.sin(angle),cos=Math.cos(angle);
 let lowest=0;
 for(let k=0;k<hull.length;k+=2)
  lowest=Math.max(lowest,hull[k]*sin+hull[k+1]*verticalScale*cos);
 return width*lowest/384;
}
function loadImage(path:string){
 return new Promise<ImageAsset>((resolve,reject)=>resources.load('late/'+path,ImageAsset,(err,image)=>err?reject(err):resolve(image)));
}
function cell(w:number,h:number){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function makeRoom(design:LateDesign):RoomDefinition{
 const items:Item[]=[],graphics:number[]=[],counts=design.categories.map(()=>0);
 for(const [surface,baseX,baseY,order,near=1] of design.piles){
  let parent:number|null=null;
  for(let depth=0;depth<order.length;depth++){
   const cat=Number(order[depth]),id=items.length,sprite=design.sprite[cat],number=counts[cat]++;
   const variant=number%2, perspective=(baseY<500?.84:baseY<625?.93:1.12)*near;
   const width=nominalWidth[sprite]*perspective*(1+(number%3-1)*.043);
   const atop=parent!==null&&flat.has(design.sprite[items[parent].cat]);
   const dx=depth===0?0:((id-depth)%2===0?1:-1)*(depth===1?9:15)*perspective;
   const contactX=baseX+dx,contactY=baseY+(depth?(atop?-2:5)*depth*perspective:0);
   const angle=flat.has(sprite)?((id*7%25)-12)*Math.PI/180:((id*3%9)-4)*Math.PI/180;
   const height=contactHeight(sprite+variant*24,width,angle,restingScale(sprite,contactY));
   const name=design.names[cat][variant];
   const reason=parent===null?('It rests '+surface+'.'):atop?(name+' rests on the '+items[parent].name+' with one corner exposed.'):
    (name+' rests '+surface+', in front of the '+items[parent].name+'.');
   items.push({id,cat,name,x:contactX,y:contactY-height,width,angle,under:parent===null?[]:[parent],
    station:'room',parent,reason,contactX,contactY,height,depth});
   graphics.push(sprite+variant*24);parent=id;
  }
 }
 const paintOrder=items.slice().sort((a,b)=>{
  const root=(p:Item):Item=>p.parent===null?p:root(items[p.parent]);
  const ar=root(a),br=root(b);
  return ar.contactY-br.contactY||ar.id-br.id||a.depth-b.depth;
 });
 async function art(scale:number):Promise<RoomArt>{
  const [bg,sheet]=await Promise.all([loadImage('room'+design.id),loadImage('objects')]);
  const room=cell(Math.round(420*scale),Math.round(840*scale)),ctx=room.getContext('2d')!;
  ctx.scale(room.width/420,room.height/840);ctx.fillStyle='#ecd3ac';ctx.fillRect(0,0,420,840);
  ctx.drawImage(bg.data as CanvasImageSource,0,213,420,563);
  const props=graphics.map(g=>{
   const c=cell(192,160),gc=c.getContext('2d')!;
   gc.drawImage(sheet.data as CanvasImageSource,(g%6)*192,Math.floor(g/6)*160,192,160,0,0,192,160);
   return c;
  });
  const resting=props.map((p,i)=>{
   const c=cell(192,160),r=c.getContext('2d')!,it=items[i],s=graphics[i]%24;
   const squash=restingScale(s,it.contactY);
   r.translate(96,80);r.scale(1,squash);r.drawImage(p,-96,-80);return c;
  });
  return {room,props,resting};
 }
 return {id:design.id,title:design.title,brief:design.brief,items,paintOrder,categories:design.categories,
  quotas:counts,queues:design.queues,gates:(design.gates??[]).map(([item,key])=>({item,key})),
  pairs:design.pairs??[],art};
}
export const lateRooms:RoomDefinition[]=designs.map(makeRoom);
