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
 c.fillStyle='#f0dfbe';c.fillRect(0,0,420,840);
 const g=c.createLinearGradient(0,0,420,840);g.addColorStop(0,'#fff3d6');g.addColorStop(1,'#ecce9d');
 box(c,9,12,402,815,17,'#ad8558');c.fillStyle=g;c.fillRect(13,16,394,805);
 box(c,23,28,71,31,12,'#ead8b4','#ad9069');text(c,'‹ Back',58,43,14,'#67553c');
 text(c,'Tidelight Post',210,66,31,'#3e574a',800);text(c,'Route Book',210,99,14,'#7a674d');
 for(const r of rooms){
  const i=r.id-1,x=i%2?216:22,y=137+Math.floor(i/2)*112;
  const edge=colors[i];
  box(c,x,y+3,182,96,10,'#b99a71');
  box(c,x,y,182,94,10,r.id===next?'#fff6df':'#fff0d1',r.id===next?'#8a9b6d':'#bba37a',r.id===next?2:1);
  if(postcards){
   c.drawImage(postcards,(i%2)*352,Math.floor(i/2)*72,352,72,x+3,y+3,176,36);
  }
  box(c,x+8,y+8,33,25,6,edge);text(c,String(r.id).padStart(2,'0'),x+24.5,y+21,15,'#fff7e6',700,'center','Georgia');
  fittedText(c,r.title,x+12,y+55,16,158,'#574d37',750,'left');
  text(c,lesson[i],x+12,y+79,12,edge,700,'left');
  text(c,done.has(r.id)?'Delivered':r.items.length+' items',x+169,y+79,12,'#88745a',550,'right');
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

