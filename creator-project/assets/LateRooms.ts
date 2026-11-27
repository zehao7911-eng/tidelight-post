import { ImageAsset, resources } from 'cc';
import type { Item } from './Level';
import type { RoomDefinition, RoomArt } from './Campaign';
import { lateHeights } from './LateMetrics';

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
   ['at the back left of the long table',58,450,'201'],['along the back of the long table',141,447,'403'],['in the middle of the long table',228,453,'201'],
   ['at the right end of the long table',347,449,'35'],['at the front left of the long table',82,482,'24'],['at the front right of the long table',301,481,'01'],
   ['in the upper left drawer',113,530,'05',.68],['in the upper right drawer',299,530,'31',.68],
   ['in the lower left drawer',117,578,'204',.64],['in the lower right drawer',315,579,'35',.65],
   ['at the back left of the rug',88,670,'21'],['at the back right of the rug',304,674,'305'],
   ['at the front left of the rug',126,725,'24'],['at the front right of the rug',274,730,'315']
  ],queues:[[2,4],[3,5]],gates:[[14,2],[7,14],[27,18],[24,8]]
 },
 {
  id:8,title:'Blue Glaze Studio',brief:'Find the first piece shown on the order. Leave room for pottery that travels in pairs.',
  categories:['Teacups','Glazes','Bowls','Brushes','Jugs','Ribs'],sprite:[6,10,7,9,8,11],
  names:[['Blue Floral Teacup','Koi Teacup'],['Indigo Glaze','Ochre Glaze'],['Vine Bowl','Lotus Bowl'],['Fine Glaze Brush','Round Glaze Brush'],['Terracotta Jug','Celadon Jug'],['Beech Pottery Rib','Crescent Pottery Rib']],
  piles:[
   ['at the left end of the window bench',46,416,'201'],['at the back left of the stone worktop',123,406,'43'],['in the middle of the stone worktop',204,412,'120'],
   ['at the back right of the stone worktop',285,405,'23'],['at the right end of the window bench',362,416,'105'],
   ['at the front left of the workbench',91,440,'50'],['at the front right of the workbench',326,442,'41'],
   ['on the left side of the pottery wheel',167,565,'250',.81],['on the right side of the pottery wheel',246,564,'13',.81],
   ['on the tiles left of the wheel',72,606,'410'],['on the tiles right of the wheel',349,607,'25'],
   ['on the floor left of the pedal',73,683,'23'],['on the floor in front of the pedal',199,698,'413'],['on the floor right of the pedal',326,690,'50'],
   ['on the near edge of the blue tiles',244,747,'15']
  ],queues:[[2,4],[3,5]],pairs:[[1,7],[10,26],[18,29]]
 },
 {
  id:9,title:'Weather Watch',brief:'Find the first item on each order, then switch between the two as you sort.',
  categories:['Compasses','Flags','Rulers','Scopes','Bells','Vanes','Keys'],sprite:[12,17,13,14,15,16,0],
  names:[['Marine Pocket Compass','Octagonal Compass'],['Signal Pennant','Checkered Reply Flag'],['Brass Folding Rule','Elm Square'],['Brass Spyglass','Sea Green Scope'],['Brass Watch Bell','Porcelain Watch Bell'],['Copper Arrow Vane','Rooster Vane'],['Cabinet Key','Star Watch Key']],
  piles:[
   ['at the back left of the chart table',118,428,'210'],['on the chart table by the window',193,423,'31'],['in the middle of the chart table',271,432,'120'],
   ['at the back right of the chart table',349,428,'46'],['at the front left of the chart table',119,470,'105'],['at the middle of the front edge',235,470,'230'],
   ['at the front right of the chart table',356,470,'11'],['at the far end of the window bench',61,505,'06',.72],['at the near end of the window bench',31,540,'13',.68],
   ['on the floor by the left table leg',73,613,'20'],['on the floor by the middle table leg',198,611,'51'],['on the floor by the right table leg',329,617,'44'],
   ['on the left side of the wooden floor',76,682,'236'],['in the middle of the wooden floor',207,682,'05'],['on the right side of the wooden floor',338,683,'23'],
   ['in the middle of the near deck',201,738,'41'],['in the center of the watch desk',204,452,'4',.75]
  ],queues:[[2,4,6],[3,5]],gates:[[15,9],[27,19],[33,9]],pairs:[[1,4],[14,34]]
 },
 {
  id:10,title:'Lantern Regatta',brief:'Break the seals and collect the pairs. Each completed order lights a harbor lantern.',
  categories:['Lanterns','Ribbons','Boats','Fans','Drums','Holders','Keys'],sprite:[18,21,23,22,20,19,0],
  names:[['Red Tassel Lantern','Blue Palace Lantern'],['Teal Brocade Ribbon','Coral Satin Ribbon'],['Red-Edged Paper Boat','Jade Paper Boat'],['Plum Blossom Fan','Spring Blossom Fan'],['Wave Hand Drum','Rosewood Tambourine'],['Pine Candleholder','Rose Candleholder'],['Brass Lantern Key','Star Cabin Key']],
  piles:[
   ['on the left rear bench',114,407,'210',.65],['on the right rear bench',310,407,'31',.65],
   ['on the low table to the left',76,430,'410',.75],['on the low table to the right',341,430,'316',.75],
   ['on the left stool',45,461,'52',.88],['on the right stool',374,462,'20',.88],
   ['at the back of the left lantern table',81,542,'410'],['at the back of the right lantern table',339,544,'53'],
   ['on the long table at the front left',41,596,'216'],['on the long table at the front right',376,603,'103'],
   ['at the far end of the pier walkway',203,502,'40'],['in the middle of the pier walkway',213,578,'51'],
   ['on the walkway between the tables',197,646,'324'],['on the floor by the left table leg',76,702,'26'],
   ['in the center of the deck',199,713,'350'],['on the floor by the right table leg',337,701,'41']
  ],queues:[[2,4,6],[3,5]],gates:[[7,10],[19,22],[36,34]],pairs:[[1,4],[13,27],[21,37]]
 }
];

const flat=new Set([0,1,2,3,9,11,12,13,14,17,21,22,23]);
const nominalWidth=[43,60,65,67,43,44,49,66,51,50,53,53,58,61,58,47,53,62,55,44,57,56,67,58];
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
   const squash=flat.has(sprite)?(contactY<500?.64:.78):.94;
   const height=width*lateHeights[sprite+variant*24]*squash/384;
   const angle=flat.has(sprite)?((id*7%25)-12)*Math.PI/180:((id*3%9)-4)*Math.PI/180;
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
   const squash=flat.has(s)?(it.contactY<500?.64:.78):.94;
   r.translate(96,80);r.scale(1,squash);r.drawImage(p,-96,-80);return c;
  });
  return {room,props,resting};
 }
 return {id:design.id,title:design.title,brief:design.brief,items,paintOrder,categories:design.categories,
  quotas:counts,queues:design.queues,gates:(design.gates??[]).map(([item,key])=>({item,key})),
  pairs:design.pairs??[],art};
}
export const lateRooms:RoomDefinition[]=designs.map(makeRoom);
