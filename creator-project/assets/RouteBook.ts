import {box,fittedText,text,uiFont} from './Illustration';
import type {RoomDefinition} from './Campaign';

const lesson=['Sorting','Zoom & pan','Keys & seals','Paired items','Deep stacks','Locks & pairs','Key chains','First items','Crossed orders','Festival finale'];
const colors=['#528c78','#507990','#af754b','#a55e66','#6e748f','#728044','#97714a','#a0554b','#517c84','#7f688a'];

export function routeAt(x:number,y:number){
 const col=x>=22&&x<=204?0:x>=216&&x<=398?1:-1;
 const row=Math.floor((y-137)/112);
 if(col<0||row<0||row>=5||y-137-row*112>96)return 0;
 return row*2+col+1;
}

export function routeBook(c:CanvasRenderingContext2D,rooms:RoomDefinition[],done:Set<number>,next:number,postcards?:CanvasImageSource){
 c.fillStyle='#f7eee0';c.fillRect(0,0,420,840);
 box(c,9,13,402,811,19,'#c5aa8c');box(c,9,10,402,811,19,'#fff8ea','#8b6d5a',1.6);
 c.save();c.setLineDash([3,5]);box(c,16,17,388,796,15,'transparent','#dcc7ad');c.restore();
 box(c,23,28,71,31,10,'#f5e7d2','#a48970');text(c,'‹ Back',58,43,14,'#715543');
 text(c,'Tidelight Post',210,64,32,'#694b38',800,'center','Georgia');
 text(c,'Route Book',210,99,17,'#776149',700);
 for(const r of rooms){
  const i=r.id-1,x=i%2?216:22,y=137+Math.floor(i/2)*112;
  const edge=colors[i];
  box(c,x,y+3,182,96,10,'#cebaa2');
  box(c,x,y,182,96,10,'#fffaf0',r.id===next?'#719886':'#b49a80',r.id===next?2:1.2);
  if(postcards){
   c.save();const frame=new Path2D();frame.moveTo(x+11,y+4);frame.arcTo(x+77,y+4,x+77,y+92,7);frame.arcTo(x+77,y+92,x+4,y+92,7);frame.arcTo(x+4,y+92,x+4,y+4,7);frame.arcTo(x+4,y+4,x+77,y+4,7);frame.closePath();c.clip(frame);
   c.drawImage(postcards,(i%2)*160,Math.floor(i/2)*192,160,192,x+4,y+4,73,88);
   c.restore();
  }
  box(c,x+7,y+7,23,18,5,'#fff7ea','#917864',1);text(c,String(r.id).padStart(2,'0'),x+18.5,y+16,11,'#604735',750);
  const words=r.title.split(' '),last=words.pop()!;
  fittedText(c,words.join(' '),x+84,y+20,15,91,'#5d4333',750,'left');
  fittedText(c,last,x+84,y+37,15,91,'#5d4333',750,'left');
  fittedText(c,lesson[i],x+84,y+60,11.5,91,edge,700,'left');
  text(c,done.has(r.id)?'✓ Delivered':r.items.length+' items',x+84,y+79,11,'#796555',550,'left');
 }
 text(c,done.size+' of '+rooms.length+' stops complete',210,738,17,'#516d5b',750);
 text(c,'Choose a stop to play.',210,773,15,'#7e694e',550);
}

export function pieceTag(c:CanvasRenderingContext2D,x:number,y:number,label:string,fill:string){
 c.font='750 9px '+uiFont;
 const halfWidth=Math.ceil(c.measureText(label).width/2)+4;
 const center=Math.max(halfWidth+1,Math.min(419-halfWidth,x));
 box(c,center-halfWidth,y-7,halfWidth*2,14,4,fill,'#f8ecd1',1);
 text(c,label,center,y,9,'#fff8e6',750);
 return {x:center,y,halfWidth};
}

