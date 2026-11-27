import { ImageAsset, resources } from 'cc';
import type { RoomDefinition } from './Campaign';
import type { Item } from './Level';

type Anchor=[x:number,y:number,width:number,surface:string];
type Theme={
 id:number; title:string; brief:string; categories:string[]; names:string[];flat:number[];
 anchors:Anchor[];
};
const themes:Theme[]=[
 {id:3,title:'Lighthouse Keep',brief:'Pick up each key to open its matching seal.',categories:['Keys','Bottles','Flags','Bells','Journals','Shells'],
  names:['Brass Star Key','Reef Gate Key','Clear Glass Bottle','Mint Flask','White Signal Flag','Crimson Signal Flag','Brass Harbor Bell','Midnight Handbell','Coral Notebook','Deep Bay Logbook','Peach Scallop','Cream Conch'],flat:[0,2,4],
  anchors:[[57,319,54,'in the upper left cubby'],[129,384,55,'in the lower left cubby'],[85,442,64,'on the left end of the counter'],[174,435,61,'in the middle of the counter'],[274,438,63,'on the right side of the counter'],[365,443,63,'on the far right of the counter'],[32,575,55,'on the left side of the low crate'],[83,551,56,'on the right side of the low crate'],[284,602,66,'on the floor behind the rug'],[140,711,76,'on the left edge of the striped rug'],[238,682,80,'in the middle of the striped rug'],[349,718,79,'on the right edge of the striped rug']]},
 {id:4,title:'Sail Loft',brief:'Uncover both items with the same pair number. Tap either to collect both.',categories:['Spools','Fabric','Buttons','Shears','Pins','Tapes'],
  names:['Camellia Spool','Teal Spool','Ochre Fabric','Sea Salt Fabric','Celadon Button','Crimson Button','Bronze Shears','Blue Shears','Berry Pincushion','Amber Needle Case','Ivory Tape Measure','Mist Blue Tape'],flat:[1,2,3,5],
  anchors:[[286,305,50,'on the upper wall shelf'],[356,350,51,'on the lower wall shelf'],[57,493,63,'on the left side of the cutting table'],[150,466,65,'at the back of the cutting table'],[233,492,65,'in the middle of the cutting table'],[321,483,62,'on the right side of the cutting table'],[251,405,44,'on the yellow stool'],[360,415,52,'on the sewing bench'],[326,638,69,'on the floor in front of the bench'],[76,711,75,'on the left edge of the blue rug'],[199,692,77,'in the middle of the blue rug'],[326,714,76,'on the right edge of the blue rug']]},
 {id:5,title:'Chart Room',brief:'The drawers are stacked four deep. Zoom in, look for an edge, and start at the top.',categories:['Charts','Ink','Compasses','Journals','Stamps','Rulers'],
  names:['Tied Sea Chart','Foldout Shoal Map','Deep Bay Ink','Amber Ink Bottle','Brass Ship Compass','Jade Compass','Moss Field Journal','Leather Survey Book','Red Ship Stamp','Green Route Stamp','Beech Folding Rule','Brass Set Square'],flat:[0,2,3,5],
  anchors:[[42,313,49,'in the upper filing cubby'],[72,381,49,'in the lower filing cubby'],[69,509,62,'in the upper left chart drawer'],[85,440,59,'on the filing cabinet'],[215,435,63,'in the middle of the cabinet top'],[347,447,62,'on the right end of the cabinet'],[158,515,64,'on the right side of the upper drawer'],[249,603,68,'in the lower right chart drawer'],[347,613,65,'on the right side of the lower drawer'],[64,699,78,'on the left side of the tiled floor'],[191,728,83,'in the middle of the tiled floor'],[323,701,76,'on the right side of the tiled floor']]},
 {id:6,title:'Harbor Glasshouse',brief:'Open the seals and collect matching pairs. Save tray space for the next order.',categories:['Keys','Plants','Seeds','Cans','Tools','Feed'],
  names:['Iron Leaf Key','Brass Petal Key','Potted Rosemary','Jade Succulent','Sunflower Seeds','Purple Leaf Seeds','Celadon Watering Can','Mist Blue Watering Can','Chestnut Trowel','Red Hand Fork','Amber Plant Tonic','Leaf Feed'],flat:[0,2,4],
  anchors:[[55,465,56,'on the left side of the potting bench'],[147,461,55,'in the middle of the potting bench'],[254,469,62,'on the right side of the potting bench'],[368,546,61,'on the upper wooden stand'],[40,565,56,'on the terracotta step'],[156,606,65,'on the floor under the potting bench'],[294,603,63,'on the left of the lower plant stand'],[363,621,64,'on the right of the lower plant stand'],[67,653,72,'on the left flagstones'],[165,685,77,'on the center flagstones'],[255,683,77,'on the stones in front of the stand'],[361,735,76,'at the end of the stone path']]}
];

// Lists go from the surface upwards. Each type appears five times in a 30-piece room.
const basePiles=[
 [3,0],[2,5,1],[0,4,2],[4,1],[4,3],[1,5,0],
 [2,4],[3,5,1],[0],[4,0,5],[3,1,2],[5,2,3]
];
const shifts=[0,-12,13,-2];
const turns=[-11,8,-5,14,-14,4,10,-4,7,-8,12,-15];
const palette=[0,0,12,-15,22,-20];
// Front edges of recessed shelves and open drawers, in room coordinates.
type Lip=[x0:number,y0:number,x1:number,y1:number];
const lips:Record<number, Record<number,Lip>>={
 3:{0:[3,317,205,325],1:[3,388,200,381],2:[47,448,419,454],3:[47,448,419,454],4:[47,448,419,454],5:[47,448,419,454]},
 4:{0:[232,309,399,304],1:[225,351,398,352],2:[3,548,410,484],3:[3,548,410,484],4:[3,548,410,484],5:[3,548,410,484]},
 5:{0:[0,312,114,326],1:[0,387,113,380],2:[0,516,191,525],6:[0,516,191,525],7:[182,614,393,628],8:[182,614,393,628]}
};
function image(key:string){
 return new Promise<ImageAsset>((resolve,reject)=>resources.load('middle/'+key,ImageAsset,(error,asset)=>error?reject(error):resolve(asset)));
}
function canvas(width:number,height:number){
 const cell=document.createElement('canvas');
 cell.width=width;cell.height=height;return cell;
}

function make(theme:Theme):RoomDefinition{
 const {id,anchors}=theme;
 const stacks=basePiles.map(p=>p.slice());
 if(id===3)stacks[10]=[2,1,3];
 if(id===4)stacks[2]=[4,0,2];
 if(id===5){stacks[2].splice(1,0,5);stacks[7]=[4,3,5,1];}
 if(id===6){stacks[2].splice(1,0,5);stacks[4].unshift(3);stacks[8].unshift(2);}
 const items:Item[]=[],ids:number[][]=[],quotas=theme.categories.map(()=>0);
 const spriteCells:number[]=[],variants:number[]=[],pileForItem:number[]=[];
 stacks.forEach((stack,pile)=>{
  const [ax,ay,width,surface]=anchors[pile],list:number[]=[];
  stack.forEach((cat,depth)=>{
   const ordinal=quotas[cat]++,sprite=2*cat+ordinal%2;
   const cell=items.length,parent=depth?list[depth-1]:null;
   const dir=pile%2?1:-1,flat=theme.flat.includes(cat);
   const size=width*(depth===0?1:depth===1?.88:depth===2?.76:.69);
   const close=id===5&&(pile===2||pile===7)||id===6&&pile===1;
   const rulerStamp=id===5&&pile===2&&depth===2;
   const x=ax+dir*shifts[depth]*(close?.48:1)+(rulerStamp?8:0),behindFlat=parent!==null&&theme.flat.includes(items[parent].cat);
   const foot=parent===null?ay:items[parent].contactY+(behindFlat?-.8:5);
   const shelf=pile<2&&id!==6,table=(id===3||id===4)&&pile>=2&&pile<=5;
   const y=foot-size*(flat?(shelf?.19:table?.16:.05):.32)+(rulerStamp?4:0);
   const degrees=flat?turns[pile]+(depth%2?-20:8)+((pile+depth)%3)*5:((pile*3+depth)%11)-5;
   const name=theme.names[sprite],reason=parent===null?'It rests '+surface+'.':behindFlat?'This lies on the '+items[parent].name+'.':'This sits in front of the '+items[parent].name+'.';
   items.push({id:cell,cat,name,x,y,width:size,angle:degrees*Math.PI/180,
    under:parent===null?[]:[parent],station:'bedroom',parent,reason,contactX:x,contactY:foot,height:0,depth});
   spriteCells.push(sprite);variants.push(Math.floor(ordinal/2));pileForItem.push(pile);
   list.push(cell);
  });
  ids.push(list);
 });
 const top=(pile:number)=>ids[pile][ids[pile].length-1];
 const pairs:[number,number][]=[];
 const gates:{item:number,key:number}[]=[];
 if(id===3||id===6){
  gates.push({item:top(7),key:top(0)},{item:top(4),key:top(8)},{item:top(9),key:top(5)});
 }
 if(id===4||id===6){
  pairs.push([top(0),top(5)],[top(1),top(3)],[id===6?ids[0][0]:top(2),top(10)]);
  if(id===6)pairs.push([top(6),ids[3][0]]);
 }
 const paintOrder=ids.slice().sort((a,b)=>items[a[0]].contactY-items[b[0]].contactY).reduce((acc,list)=>acc.concat(list),[] as number[]).map(n=>items[n]);
 function clip(c:CanvasRenderingContext2D,it:Item){
  const lip=lips[id]?.[pileForItem[it.id]];
  if(!lip)return;
  const [x0,y0,x1,y1]=lip;
  const front=(x:number)=>y0+(x-x0)*(y1-y0)/(x1-x0);
  c.beginPath();c.moveTo(-500,-100);c.lineTo(900,-100);
  c.lineTo(900,front(900));c.lineTo(-500,front(-500));c.closePath();c.clip();
 }
 async function art(scale:number){
  const [background,sheet]=await Promise.all([image('room'+id),image('props'+id)]);
  const room=canvas(Math.round(420*scale),Math.round(840*scale)),c=room.getContext('2d')!;
  c.scale(room.width/420,room.height/840);c.fillStyle='#f9dfb4';c.fillRect(0,0,420,840);
  c.drawImage(background.data as CanvasImageSource,0,210,420,567);
  const props=items.map(it=>{
   const cell=canvas(192,160),ctx=cell.getContext('2d')!,sprite=spriteCells[it.id],variant=variants[it.id];
   if(variant%2){ctx.translate(192,0);ctx.scale(-1,1);}
   const hue=palette[(variant*2+sprite%2)%palette.length];
   if(hue)ctx.filter='hue-rotate('+hue+'deg) saturate(.83)';
   ctx.drawImage(sheet.data as CanvasImageSource,sprite%4*192,Math.floor(sprite/4)*160,192,160,0,0,192,160);
   return cell;
  });
  const resting=items.map(it=>{
   const cell=canvas(192,160),ctx=cell.getContext('2d')!;
   const flat=theme.flat.includes(it.cat),tilt=flat?(it.y<535?.68:it.y<650?.78:.88):.97;
   ctx.translate(96,80);ctx.transform(.98,0,flat?.075:0,tilt,0,0);ctx.drawImage(props[it.id],-96,-80);
   return cell;
  });
  if(!lips[id])return {room,props,resting};
  // Pointer masks stay in sprite coordinates. Rendering uses the very same clip in
  // room coordinates so that springing artwork can move behind the stationary lip.
  const hitSprites=items.map(it=>{
   const source=resting[it.id];
   if(!lips[id][pileForItem[it.id]])return source;
   const cell=canvas(192,160),ctx=cell.getContext('2d')!;
   const co=Math.cos(it.angle),si=Math.sin(it.angle),k=192/it.width;
   ctx.setTransform(k*co,-k*si,k*si,k*co,96-k*(it.x*co+it.y*si),80+k*(it.x*si-it.y*co));
   clip(ctx,it);ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(source,0,0);
   return cell;
  });
  return {room,props,resting,hitSprites};
 }
 return {id,title:theme.title,brief:theme.brief,items,paintOrder,categories:theme.categories,
  quotas,queues:[[2,4],[3,5]],art,gates,pairs,clip:lips[id]?clip:undefined};
}
export const middleRooms:RoomDefinition[]=themes.map(make);
