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
  anchors:[
   [55,449,42,'in the top signal cubby'],
   [130,474,41,'in a lower signal cubby'],
   [269,505,46,'at the back of the signal counter'],
   [309,520,47,'beside the porthole on the counter'],
   [344,540,47,'in the middle of the signal counter'],
   [385,556,48,'at the near end of the signal counter'],
   [63,598,56,'on the near end of the sea chest'],
   [139,573,54,'on the far end of the sea chest'],
   [216,608,58,'on the boards between the chest and the counter'],
   [155,691,66,'on the left of the striped rug'],
   [216,732,67,'on the near stripe of the rug'],
   [275,683,65,'on the right of the striped rug']
  ]},
 {id:4,title:'Sail Loft',brief:'Uncover both items with the same pair number. Tap either to collect both.',categories:['Spools','Fabric','Buttons','Shears','Pins','Tapes'],
  names:['Camellia Spool','Teal Spool','Ochre Fabric','Sea Salt Fabric','Celadon Button','Crimson Button','Bronze Shears','Blue Shears','Berry Pincushion','Amber Needle Case','Ivory Tape Measure','Mist Blue Tape'],flat:[1,2,3,5],
  anchors:[
   [51,522,43,'on the lower bolt shelf'],
   [125,495,42,'on the far end of the lower bolt shelf'],
   [122,582,55,'at the left end of the cutting table'],
   [184,552,55,'toward the back of the cutting table'],
   [222,607,62,'near the front of the cutting table'],
   [307,555,56,'on the right end of the cutting table'],
   [60,553,49,'on the long wooden bench'],
   [264,522,49,'in the back corner of the cutting table'],
   [357,666,59,'on the floor beside the cutting table'],
   [128,702,60,'on the left edge of the woven rug'],
   [207,743,64,'on the front edge of the woven rug'],
   [291,694,60,'on the right edge of the woven rug']
  ]},
 {id:5,title:'Chart Room',brief:'The drawers are stacked four deep. Zoom in, look for an edge, and start at the top.',categories:['Charts','Ink','Compasses','Journals','Stamps','Rulers'],
  names:['Tied Sea Chart','Foldout Shoal Map','Deep Bay Ink','Amber Ink Bottle','Brass Ship Compass','Jade Compass','Moss Field Journal','Leather Survey Book','Red Ship Stamp','Green Route Stamp','Beech Folding Rule','Brass Set Square'],flat:[0,2,3,5],
  anchors:[
   [51,483,46,'on the rear ledge of the left cabinet'],
   [94,500,48,'on top of the left plan cabinet'],
   [70,621,57,'in the left half of the upper plan drawer'],
   [151,477,48,'at the back of the left cabinet'],
   [268,500,53,'on the drafting desk near the map'],
   [364,535,59,'at the right end of the drafting desk'],
   [180,591,57,'in the right half of the upper plan drawer'],
   [123,671,60,'in the left half of the lower plan drawer'],
   [232,638,57,'in the right half of the lower plan drawer'],
   [166,730,61,'on the tiles in front of the plan chest'],
   [236,743,64,'on the tiles near the front corner'],
   [319,684,61,'on the tiled floor beside the desk']
  ]},
 {id:6,title:'Harbor Glasshouse',brief:'Open the seals and collect matching pairs. Save tray space for the next order.',categories:['Keys','Plants','Seeds','Cans','Tools','Feed'],
  names:['Iron Leaf Key','Brass Petal Key','Potted Rosemary','Jade Succulent','Sunflower Seeds','Purple Leaf Seeds','Celadon Watering Can','Mist Blue Watering Can','Chestnut Trowel','Red Hand Fork','Amber Plant Tonic','Leaf Feed'],flat:[0,2,4],
  anchors:[
   [41,582,56,'on the near end of the potting bench'],
   [96,548,55,'in the middle of the potting bench'],
   [152,518,54,'on the far end of the potting bench'],
   [370,511,51,'on the near end of the upper plant stand'],
   [316,489,45,'on the far end of the upper plant stand'],
   [194,613,59,'on the stones between the benches'],
   [303,544,47,'on the far end of the lower plant stand'],
   [368,578,53,'on the near end of the lower plant stand'],
   [82,680,59,'on the flagstones by the potting bench'],
   [151,704,63,'on the left of the main path'],
   [232,732,65,'on the stones near the front of the glasshouse'],
   [307,675,57,'on the path beside the plant stand']
  ]}
];

// Lists go from the surface upwards. Each type appears five times in a 30-piece room.
const basePiles=[
 [3,0],[2,5,1],[0,4,2],[4,1],[4,3],[1,5,0],
 [2,4],[3,5,1],[0],[4,0,5],[3,1,2],[5,2,3]
];
const shifts=[0,-8,8,-2];
const turns=[-11,8,-5,14,-14,4,10,-4,7,-8,12,-15];
const palette=[0,0,12,-15,22,-20];
// Front edges of recessed shelves and open drawers, in room coordinates.
type Lip=[x0:number,y0:number,x1:number,y1:number];
const lips:Record<number, Record<number,Lip>>={
 3:{0:[31,461,177,415],1:[31,507,176,460],
    2:[243,501,375,580],3:[243,501,375,580],4:[243,501,375,580],5:[376,580,418,557]},
 4:{0:[30,538,169,479],1:[30,538,169,479],2:[76,590,196,647],4:[196,647,373,546]},
 5:{2:[70,646,248,585],6:[70,646,248,585],7:[109,695,289,638],8:[109,695,289,638]},
 6:{0:[47,618,193,504],1:[47,618,193,504],2:[47,618,193,504],
    3:[287,484,401,550],4:[287,484,401,550],6:[264,552,372,621],7:[264,552,372,621]}
};
function image(key:string){
 return new Promise<ImageAsset>((resolve,reject)=>resources.load('middle/'+key,ImageAsset,(error,asset)=>error?reject(error):resolve(asset)));
}
function canvas(width:number,height:number){
 const cell=document.createElement('canvas');
 cell.width=width;cell.height=height;return cell;
}

// Register the drawn silhouette to the top of its shelf after foreshortening and rotation.
function floorOffset(sprite:HTMLCanvasElement,it:Item){
 const ctx=sprite.getContext('2d')!,{data}=ctx.getImageData(0,0,sprite.width,sprite.height);
 const sin=Math.sin(it.angle),cos=Math.cos(it.angle),scale=it.width/sprite.width;
 let lowest=-sprite.height;
 for(let y=0;y<sprite.height;y++)for(let x=0;x<sprite.width;x++){
  if(data[(y*sprite.width+x)*4+3]<96)continue;
  lowest=Math.max(lowest,(x+.5-sprite.width/2)*sin+(y+.5-sprite.height/2)*cos);
 }
 return lowest*scale;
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
    under:parent===null?[]:[parent],station:'bedroom',parent,reason,contactX:x,contactY:foot,height:flat?2:12,depth});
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
   const flat=theme.flat.includes(it.cat),tilt=flat?(it.contactY<535?.68:it.contactY<650?.78:.88):.97;
   ctx.translate(96,80);ctx.transform(.98,0,flat?.075:0,tilt,0,0);ctx.drawImage(props[it.id],-96,-80);
   it.y=it.contactY-floorOffset(cell,it);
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
