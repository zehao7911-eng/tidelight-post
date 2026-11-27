import {box,fittedText,text,uiFont} from './Illustration';

type C=CanvasRenderingContext2D;

const cocoa='#624639';
export const roomPaper=['#fdf1dd','#bdd7cf','#fccbba','#fbcad0','#c6e0f7','#cef0df','#d3e4b8','#fcc1b1','#9dc4e1','#d0a9d8'];

export function sampleCaption(c:C,name:string,x:number){
 c.font='650 10.5px '+uiFont;
 if(c.measureText(name).width<=72){
  text(c,name,x,821,10.5,'#745a49',650);
  return;
 }
 const words=name.split(' ');
 if(words.length===1){fittedText(c,name,x,821,10.5,72,'#745a49',650);return;}
 let split=1,narrowest=Infinity;
 for(let i=1;i<words.length;i++){
  const width=Math.max(c.measureText(words.slice(0,i).join(' ')).width,c.measureText(words.slice(i).join(' ')).width);
  if(width<narrowest){narrowest=width;split=i}
 }
 fittedText(c,words.slice(0,split).join(' '),x,816,10.5,72,'#745a49',650);
 fittedText(c,words.slice(split).join(' '),x,828,10.5,72,'#745a49',650);
}

export function paperIcon(c:C,id:number,x:number,y:number,width:number){
 c.save();c.translate(x,y);c.scale(width/40,width/40);
 const detail=(path:string,fill='',stroke=cocoa,weight=1.9)=>{
  const p=new Path2D(path);if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.lineCap='round';c.lineJoin='round';c.strokeStyle=stroke;c.lineWidth=weight;c.stroke(p)}
 };
 if(id===26||id===27){
  box(c,-16,-14,32,30,9,'#c2a88d');box(c,-16,-16,32,30,9,'#fff7ec',cocoa,1.55);
 }
 if(id===26){
  detail('M-9 -4 L-5 -4 L1 -9 Q2 -10 2 -8 L2 7 Q2 9 0 7 L-5 3 L-9 3 Z','#eba882');
  detail('M5 -5 Q10 -1 5 4 M9 -8 Q17 -1 9 7','','#987263',1.65);
 }else if(id===27){
  box(c,-6.5,-8,4.5,14,1.8,'#90796b',cocoa,1.2);box(c,2,-8,4.5,14,1.8,'#90796b',cocoa,1.2);
 }else if(id===28){
  detail('M-6 -2 L-6 -6 C-6 -14 6 -14 6 -6 L6 -2','','#876653',2.7);
  box(c,-10,-3,20,15,3,'#e7cda1',cocoa,1.7);detail('M0 2 v4','',cocoa,2);
 }else if(id===29){
  detail('M-15 -9 Q-7 -13 0 -8 Q6 -12 14 -10 L14 10 Q6 8 0 12 Q-7 8 -15 10 Z','#a5c5b7');
  detail('M-12 -11 Q-5 -13 0 -8 Q6 -13 11 -12 L11 7 Q5 7 0 10 Q-6 6 -12 8 Z','#fff1cf',cocoa,1.3);
  detail('M0 -7 v16 M3 -4 l6 -2 M-9 -5 l6 1','','#b5906c',1.2);
 }else if(id===30){detail('M-11 0 l7 8 15 -17','','#5a8068',3.2)}
 else{detail('M-13 -7 L12 -9 L14 7 L-11 10 Z','#fff1d4');detail('M-12 -6 L0 1 L11 -8','','#b77765',1.5)}
 c.restore();
}

export function roomTip(c:C,message:string){
 c.save();c.font='600 14px '+uiFont;
 const lines:string[]=[];
 let current='';
 for(const word of message.trim().split(/\s+/)){
  const candidate=current?current+' '+word:word;
  if(current&&c.measureText(candidate).width>353){lines.push(current);current=word}
  else current=candidate;
 }
 if(current)lines.push(current);
 if(!lines.length){c.restore();return}
 const w=Math.min(392,Math.max(148,...lines.map(s=>c.measureText(s).width+30)));
 const h=12+lines.length*19,top=709-h;
 box(c,(420-w)/2,top+2,w,h,12,'#7154416b');
 box(c,(420-w)/2,top,w,h,12,'#fff8eafa','#967661',1.3);
 lines.forEach((s,i)=>fittedText(c,s,210,top+6+(i+.5)*19,14,w-30,'#644435'));
 c.restore();
}

export function guideHand(c:C,x:number,y:number,time:number,mirror=false){
 c.save();c.translate(x,y+Math.sin(time*5)*2);c.scale(mirror?-1:1,1);c.rotate(-.31);
 const hand=new Path2D('M 0 1 C -2 -3 -6 -3 -6 1 L -6 14 L -10 10 Q -14 7 -16 11 Q -17 13 -14 17 L -6 28 Q -3 32 4 32 L 9 32 Q 15 31 16 25 L 18 17 Q 19 12 16 11 Q 14 10 12 13 Q 12 7 9 7 Q 7 7 6 10 Q 6 5 3 5 Q 1 5 0 8 Z');
 c.fillStyle='#fff6db';c.strokeStyle='#78583d';c.lineJoin='round';c.lineWidth=1.7;c.shadowColor='#56351e55';c.shadowOffsetY=2;c.fill(hand);c.shadowOffsetY=0;c.stroke(hand);
 box(c,-6,29,19,7,2,'#72a79b','#5e6d55');c.restore();
}

export function confetti(c:C,age:number){
 const colors=['#f4c453','#e08762','#82c3a7','#fff1c9','#76aab6'];
 c.save();
 for(let i=0;i<66;i++){
  const dir=i%2?1:-1,v=age*(1+(i%7)*.038),x=(dir===1?4:416)+dir*(55+(i*71)%350)*v;
  const y=570-(370+(i*43)%460)*v+410*v*v;
  c.save();c.translate(x,y);c.rotate(i+v*(3+i%5));c.fillStyle=colors[i%5];c.fillRect(-2,-3,4+(i%3),7);c.restore();
 }
 c.restore();
}

function emblem(c:C,x:number,y:number,r:number){
 c.save();c.translate(x,y);c.shadowColor='#6c482547';c.shadowOffsetY=3;
 c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#d4943e';c.fill();c.shadowOffsetY=0;c.strokeStyle='#8c612d';c.lineWidth=1.5;c.stroke();
 c.beginPath();c.arc(-1,-2,r*.82,0,7);c.fillStyle='#f7ce6c';c.fill();c.strokeStyle='#ffe7a2';c.lineWidth=2;c.stroke();
 c.strokeStyle='#97703c';c.lineWidth=Math.max(1,r*.09);c.lineCap='round';c.beginPath();c.moveTo(-r*.46,r*.16);c.quadraticCurveTo(-r*.25,-r*.12,0,r*.09);c.quadraticCurveTo(r*.23,r*.29,r*.43,-r*.05);c.stroke();
 c.beginPath();c.arc(r*.15,-r*.26,r*.12,0,7);c.fillStyle='#a67d38';c.fill();c.restore();
}

export function homeDesk(c:C,scene:HTMLCanvasElement,postage:number,completed:number,recommended:number,title:string){
 c.fillStyle='#f8edda';c.fillRect(0,0,420,840);
 const sw=scene.width,sh=scene.height;c.drawImage(scene,0,sh*.255,sw,sh*.666,0,18,420,552);
 box(c,14,18,150,36,18,'#fff0cc','#96774e',1.4);emblem(c,35,36,12);
 fittedText(c,postage+(postage===1?' stamp':' stamps'),57,36,15,98,'#775635',700,'left');
 box(c,291,18,115,36,18,'#fff0cc','#96774e',1.4);text(c,'Route Book',348,36,14,'#655a3c',700);
 box(c,18,532,384,250,20,'#bea48b');box(c,18,527,384,250,20,'#fff8e9','#94755c',1.7);
 text(c,'Tidelight Post',210,565,30,'#684a39',800,'center','Georgia');box(c,77,590,266,1,0,'#d4bda1');
 const nextStop='Stop '+String(recommended).padStart(2,'0')+' · '+title;
 fittedText(c,completed===10?'All ten stops complete!':nextStop,210,616,18,343,'#6b6248',700);
 box(c,63,656,294,51,14,'#3c665b');box(c,63,652,294,50,14,'#5a8d77','#507763',1.4);
 fittedText(c,completed===10?'Visit '+title:'Start delivery',210,677,19,267,'#fff4dc',750);
 if(completed){box(c,123,721,174,33,12,'#f1dfb8','#bda17b');text(c,'Replay first stop',210,737,14,'#7e6141')}
}

export function harborLanterns(c:C,filled:boolean[],time:number){
 c.save();c.lineWidth=1.7;c.strokeStyle='#705b43';c.beginPath();c.moveTo(-6,218);c.quadraticCurveTo(210,264,426,218);c.stroke();
 for(let i=0;i<filled.length;i++){
  const x=(i+.5)*420/filled.length,t=x/420,y=220+88*t*(1-t);
  c.save();c.translate(x,y);c.rotate(Math.sin(time*1.4+i)*.03);
  if(filled[i]){const halo=c.createRadialGradient(0,10,3,0,10,22);halo.addColorStop(0,'#ffd976af');halo.addColorStop(1,'#ffe48c00');c.fillStyle=halo;c.fillRect(-22,-13,44,46)}
  box(c,-3,0,6,6,1,'#645d42');
  box(c,-6.5,5,13,14,5,filled[i]?'#f6ba55':'#95a29a','#725f45',1);
  if(filled[i])box(c,-3,7,6,9,3,'#ffe7a2');
  box(c,-4,18,8,2,1,'#776345');c.restore();
 }
 c.restore();
}

export function awardCard(c:C,count:number,finalPort=false){
 box(c,42,264,336,305,18,'#8d6547');box(c,42,259,336,304,18,'#fff0cf','#b48b5e',2);
 box(c,67,280,286,4,2,'#80a58e');
 fittedText(c,finalPort?'The harbor is lit!':'Delivery complete!',210,312,26,296,'#484b37',800);
 text(c,'All '+count+' items sorted.',210,335,14,'#79735a',500);
 emblem(c,210,379,33);text(c,'+20 stamps',210,429,20,'#845b32',750);
 box(c,83,463,254,47,13,'#476f61');text(c,'Collect stamps',210,486,18,'#fff4d9',750);
 box(c,94,516,232,33,10,'#e5d6b8','#bfa981');text(c,'Video bonus · 40 stamps',210,533,14,'#83745e',600);
}
