import { ImageAsset, resources } from 'cc';
import type { Item } from './Level';

// Each pile has one physical support. Entries run from the surface outwards.
// The offsets reveal the cuff, hem, or handle of the item below the top one.
type Piece = [sprite: number, name: string, dx: number, dy: number, width: number, degrees: number];
type Pile = { surface: string; x: number; y: number; pieces: Piece[] };
const piles: Pile[] = [
 {surface:'on the left side of the chest',x:48,y:486,pieces:[
  [8,'Lighthouse Stripe Tee',0,0,67,-9],[3,'Moss Ribbed Sock',10,-5,47,16]]},
 {surface:'on the right side of the chest',x:124,y:470,pieces:[
  [12,'Indigo Pleated Skirt',0,0,63,-8],[5,'Navy Pom-Pom Hat',10,-7,47,-4]]},
 {surface:'on the quilt by the headboard',x:277,y:438,pieces:[
  [9,'Coral Cardigan',0,0,71,-13],[10,'Pine Cable Sweater',16,7,63,5],[0,'Blue Bay Stripe Sock',3,4,48,-19]]},
 {surface:'on the bed by the pillow',x:364,y:456,pieces:[
  [17,'Ocean Canvas Tote',0,0,67,10],[6,'Ribbon Straw Hat',9,-5,53,7]]},
 {surface:'on the quilt at the foot of the bed',x:305,y:481,pieces:[
  [15,'Blue Lounge Pants',0,0,73,-25],[11,'Sunflower Shirt',13,-1,62,4],[16,'Tan Satchel',-3,6,49,-13]]},
 {surface:'on the floor in front of the chest',x:56,y:604,pieces:[
  [1,'Berry Dot Sock',0,0,48,-24],[13,'Crimson Pleated Skirt',17,6,72,17],[9,'Dusty Rose Cardigan',32,-4,68,-12]]},
 {surface:'on the floor left of the bed',x:159,y:578,pieces:[
  [19,'Ashwood Hanger',0,0,75,-18],[14,'Seabreeze Jeans',12,6,73,13],[2,'Morning Star Sock',-2,5,50,-17]]},
 {surface:'on the far edge of the woven rug',x:264,y:621,pieces:[
  [8,'Indigo Sailor Top',0,0,77,9],[7,'Red Sail Cap',13,-3,55,-10]]},
 {surface:'on the floor past the foot of the bed',x:367,y:636,pieces:[
  [19,'Beechwood Hanger',0,0,72,14],[18,'Blossom Backpack',3,8,64,6]]},
 {surface:'on the left side of the woven rug',x:82,y:672,pieces:[
  [13,'Rose Pleated Skirt',0,0,85,-6],[11,'Almond Shirt',18,-7,75,12]]},
 {surface:'in the center of the woven rug',x:184,y:711,pieces:[
  [19,'Honeywood Hanger',0,0,89,9],[12,'Chestnut Pleated Skirt',10,4,84,-17],[10,'Forest Knit Sweater',28,-10,78,3]]},
 {surface:'on the right side of the woven rug',x:293,y:684,pieces:[
  [4,'Oat Stripe Sock',0,0,53,10],[15,'Sky Blue Lounge Pants',7,8,85,-7],[16,'Moss Satchel',23,-6,63,11]]}
];

const categories=['Socks','Hats','Tops','Bottoms','Bags','Hangers'];
const quotas=[5,3,8,7,4,3];
const queues=[[2,4],[3,5]];
const spriteCategories=[0,0,0,0,0,1,1,1,2,2,2,2,3,3,3,3,4,4,4,5];
const cropTop=148,backgroundHeight=1024;
const framedY=(y:number)=>210+((y-210)/567*backgroundHeight-cropTop)*567/(backgroundHeight-cropTop);
const items:Item[]=[];
const sprites:number[]=[];
for(const pile of piles){
 let parent:number|null=null;
 pile.pieces.forEach(([sprite,name,dx,dy,width,degrees],depth)=>{
  const x=pile.x+dx,y=framedY(pile.y+dy),id=items.length;
  const reason=parent===null?('It rests '+pile.surface+'.'):('This covers the '+items[parent].name+', leaving an edge visible.');
  items.push({id,cat:spriteCategories[sprite],name,x,y,width,angle:degrees*Math.PI/180,
   under:parent===null?[]:[parent],station:'bedroom',parent,reason,contactX:x+1,
   contactY:y+width*.12,height:0,depth});
  sprites.push(sprite);
  parent=id;
 });
}
export const secondLevel={items, paintOrder:items.slice(), categories, quotas, queues};

function image(path:string){
 return new Promise<ImageAsset>((resolve,reject)=>{
  resources.load('bedroom/'+path,ImageAsset,(error,asset)=>error?reject(error):resolve(asset));
 });
}
export async function createBedroomArt(scale:number){
 const [environment,sheet]=await Promise.all([image('room'),image('pieces')]);
 const room=document.createElement('canvas');
 room.width=Math.round(420*scale);room.height=Math.round(840*scale);
 const ctx=room.getContext('2d')!;
 ctx.scale(room.width/420,room.height/840);
 ctx.fillStyle='#f9dfb4';ctx.fillRect(0,0,420,840);
 ctx.drawImage(environment.data as CanvasImageSource,0,cropTop,768,backgroundHeight-cropTop,0,210,420,567);
 const seen=new Map<number,number>();
 const props=sprites.map(sprite=>{
  const cell=document.createElement('canvas');cell.width=192;cell.height=160;
  const art=cell.getContext('2d')!;
  const variant=seen.get(sprite)||0;seen.set(sprite,variant+1);
  if(variant%2){art.translate(192,0);art.scale(-1,1);}
  art.drawImage(sheet.data as CanvasImageSource,192*(sprite%4),160*Math.floor(sprite/4),
   192,160,0,0,192,160);
  if(variant){
   // Tint only the cloth and wood tones. Preserve ink outlines, highlights and alpha.
   const pixels=art.getImageData(0,0,192,160),p=pixels.data;
   for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue;
    const r=p[i],g=p[i+1],b=p[i+2];
    const light=(r+g+b)/3,mid=Math.max(0,1-Math.abs(light-150)/120);
    if(sprite===16){p[i]=r*(1-.31*mid);p[i+1]=g+(r-g)*mid*.39;}
    else if(sprite===12){p[i]=r+(b-r)*mid*.78;p[i+1]=g+(b-g)*mid*.28;p[i+2]=b*(1-.32*mid);}
    else {p[i]=r*(1-.11*mid);p[i+1]=g*(1-.06*mid);p[i+2]=b+(230-b)*mid*.12;}
   }
   art.putImageData(pixels,0,0);
  }
  return cell;
 });
 const resting=props.map((source,i)=>{
  const it=items[i],sprite=sprites[i],cell=document.createElement('canvas');
  cell.width=192;cell.height=160;
  const art=cell.getContext('2d')!;
  const flat=it.cat===0||it.cat===2||it.cat===3||it.cat===5;
  // Looking down onto the chest is shallower than looking down onto the foreground rug.
  const surfaceScale=it.y<framedY(500)?.61:it.y<framedY(625)?.74:.84;
  const vertical=it.cat===0?Math.max(.82,surfaceScale):flat?surfaceScale:(sprite===17?.78:.88);
  art.translate(96,80);art.transform(.99,0,flat?.09:.025,vertical,0,0);
  art.drawImage(source,-96,-80);
  return cell;
 });
 return {room,props,resting};
}
