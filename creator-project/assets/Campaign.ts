import {categories,items,paintOrder,quotas} from './Level';
import type {Item,Gate} from './Level';
import {secondLevel, createBedroomArt} from './SecondLevel';
import {middleRooms} from './MiddleRooms';
import {lateRooms} from './LateRooms';

export type RoomArt={room:HTMLCanvasElement;props:HTMLCanvasElement[];resting:HTMLCanvasElement[];hitSprites?:HTMLCanvasElement[]};
export type RoomDefinition={
 id:number;title:string;brief:string;items:Item[];paintOrder:Item[];categories:string[];quotas:number[];queues:number[][];
 art?:(scale:number)=>Promise<RoomArt>;gates?:Gate[];pairs?:[number,number][];leads?:Record<number,number>;
 clip?:(c:CanvasRenderingContext2D,it:Item)=>void;
};

export const campaign:RoomDefinition[]=[
 {id:1,title:'Morning Mail',brief:'Tap the glowing snack to pack it in the left bag.',items,paintOrder,categories,quotas,queues:[[2,4],[3]]},
 {id:2,title:'Seaside Wardrobe',brief:'Pinch to zoom in. Drag to look around the room.',...secondLevel,art:createBedroomArt},
 ...middleRooms,...lateRooms
].sort((a,b)=>a.id-b.id);

for(const room of campaign){
 if(room.id<8||room.leads)continue;
 // The first tagged delivery is visible before its order opens. It can also be reserved in the tray.
 // Select distinct piles away from gates and paired pieces, so every mark has a readable meaning.
 const restricted=new Set([...(room.gates??[]).flatMap(g=>[g.key,g.item]),...(room.pairs??[]).flat()]);
 const cats=room.id===8?[1]:room.id===9?[0,2]:[0,1,2];
 room.leads={};
 for(const cat of cats){
  const options=room.items.filter(p=>p.cat===cat);
  const first=options.filter(p=>!restricted.has(p.id)).sort((a,b)=>b.depth-a.depth||a.id-b.id)[0]??options[0];
  if(first)room.leads[cat]=first.id;
 }
}

