// Original cut-paper props and room illustration. All curves are authored in local coordinates.
import {items} from './Level';
type C=CanvasRenderingContext2D;
const ink='#443e35', cream='#ffebc7', blue='#4b7789', teal='#629d89', red='#c46144', gold='#e7ac52';
function shape(c:C,d:string,fill:string,stroke=ink,lw=2.1){
 const p=new Path2D(d);c.fillStyle=fill;c.fill(p);if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke(p)}
}
function line(c:C,d:string,color=ink,w=2){const p=new Path2D(d);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke(p)}
export function box(c:C,x:number,y:number,w:number,h:number,r:number,fill:string,stroke='',lw=1){
 const p=new Path2D();const v=Math.min(r,w/2,h/2);p.moveTo(x+v,y);p.arcTo(x+w,y,x+w,y+h,v);p.arcTo(x+w,y+h,x,y+h,v);p.arcTo(x,y+h,x,y,v);p.arcTo(x,y,x+w,y,v);p.closePath();c.fillStyle=fill;c.fill(p);if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(p)}
}
function dot(c:C,x:number,y:number,r:number,fill:string,stroke='',w=2){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
export const uiFont='"Segoe UI", Arial, sans-serif';
export function text(c:C,t:string,x:number,y:number,size:number,col:string,weight=600,align:CanvasTextAlign='center',family=uiFont){
 c.fillStyle=col;c.font=weight+' '+size+'px '+family;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y)
}
export function fittedText(c:C,t:string,x:number,y:number,size:number,maxWidth:number,col:string,weight=600,align:CanvasTextAlign='center',family=uiFont){
 c.font=weight+' '+size+'px '+family;
 const width=c.measureText(t).width;
 const fitted=width>maxWidth?size*maxWidth/width:size;
 text(c,t,x,y,fitted,col,weight,align,family);
}
function prop(c:C,id:number){
 const b=(x:number,y:number,w:number,h:number,r:number,color:string)=>box(c,x,y,w,h,r,color,ink,2.4);
 const s=(d:string,color:string)=>shape(c,d,color);
 const l=(d:string,color=ink,w=2)=>line(c,d,color,w);
 const o=(x:number,y:number,r:number,color:string)=>dot(c,x,y,r,color,ink);
 if(items[id].cat===4){
  const paint=[blue,teal,'',red,'','','#537286'][id]||'#af8353';
  s('M17 16 L72 12 Q79 12 81 19 L87 69 L29 78 Q19 78 17 70 Z',cream);
  s('M13 13 L71 8 Q75 8 76 13 L82 65 L23 72 Q18 72 17 65 Z',paint);l('M23 14 L31 67',cream);
  l('M33 27 L65 24 M35 52 L62 49',cream,2);
  s('M44 44 L50 29 L58 42 Z',cream);l('M35 46 Q42 42 48 45 T62 43',cream);return
 }
 switch(id){
 case 2:b(14,16,70,53,8,teal);b(22,22,53,25,4,cream);o(39,34,6,ink);o(60,34,6,ink);l('M48 36 L51 36 M24 55 L45 55 M24 61 L45 61');b(64,53,12,7,2,red);break;
 case 4:s('M18 17 L75 18 L81 58 L63 75 L13 57 Z',teal);l('M19 26 L73 30 M19 34 L74 38 M18 43 L76 47',cream,4);for(let x=20;x<62;x+=7)l('M'+x+' 61 l-3 5',cream,3);break;
 case 5:s('M30 13 L40 9 Q50 21 58 9 L69 13 L87 36 L73 48 L65 38 L69 73 L28 73 L29 39 L20 50 L7 39 Z',red);l('M31 51 L66 51 M31 59 L67 59',cream,4);l('M39 14 Q49 26 59 14',cream,3);break;
 case 7:b(10,25,80,44,8,blue);b(20,18,21,10,3,ink);b(65,20,12,7,2,gold);o(52,47,17,cream);o(52,47,12,ink);o(52,47,7,blue);dot(c,49,44,2.8,'#effaff');b(72,31,10,6,2,cream);break;
 case 8:b(9,19,81,48,6,cream);for(let i=0;i<6;i++)o(26+i%3*20,32+Math.floor(i/3)*18,6,[red,teal,gold,blue,'#aa7991','#72554b'][i]);break;
 case 9:s('M7 63 L61 13 L69 22 L18 72 L5 77 Z',blue);s('M60 13 L69 7 Q74 6 78 11 L81 15 L69 26 Z',gold);s('M17 69 L4 78 L8 63 Z',cream);l('M63 13 L74 23',ink,2);break;
 case 10:b(6,24,86,37,10,red);l('M12 35 Q40 31 85 35',cream,3);b(69,33,6,11,2,gold);l('M18 51 L31 51',cream);break;
 case 11:s('M14 27 Q11 17 23 17 L72 13 Q83 13 84 25 L87 57 Q87 67 77 68 L24 73 Q14 72 14 61 Z',gold);l('M22 26 L76 22 L79 59 L23 64 Z','#bf843e');for(let x=31;x<74;x+=15)for(let y=34;y<57;y+=13)dot(c,x,y,2.4,'#965e33');break;
 case 12:o(49,42,27,red);o(49,42,21,cream);l('M49 27 L49 43 L61 46',ink,3);l('M28 65 L23 71 M68 64 L75 70 M23 22 L31 16 M68 14 L76 22',ink,5);break;
 case 13:s('M15 35 L54 16 Q68 11 77 26 L84 41 Q87 54 72 61 L30 74 Z','#dca56e');o(30,51,18,'#e7bb83');l('M21 58 Q39 66 41 51 Q40 37 28 40 Q18 42 23 51 Q28 57 33 49',red,4);l('M51 26 l10 10 M62 20 l10 10',cream,3);break;
 case 14:b(9,25,82,43,6,teal);l('M14 24 L67 6',ink,3);b(17,31,44,9,2,cream);for(let x=18;x<60;x+=6)l('M'+x+' 46 v13',ink,2);o(74,44,9,gold);o(74,60,3,cream);break;
 case 15:s('M30 32 L9 22 L11 44 L5 53 L32 53 M65 33 L88 20 L87 39 L94 50 L65 55 Z',red);s('M26 32 Q47 11 68 29 Q82 48 65 59 Q43 77 28 58 Q18 45 26 32 Z',gold);l('M33 31 Q46 22 53 25 M35 59 Q48 66 62 54',cream,4);break;
 case 16:s('M13 59 L23 29 Q33 15 48 23 Q65 30 54 49 L73 49 L79 34 L90 37 L86 68 L14 68 Z',teal);o(38,38,13,cream);o(38,38,6,'#a27b58');l('M52 50 L80 44',cream,4);break;
 case 17:b(21,18,55,54,7,red);b(19,12,59,12,4,gold);b(24,31,49,25,2,cream);s('M39 48 Q37 32 60 34 Q57 50 39 48 Z',teal);break;
 case 18:s('M10 47 L57 32 L69 18 L85 16 L93 42 L76 50 L60 47 L16 64 Z',gold);s('M68 18 L76 50 L90 43 L83 15 Z',blue);l('M21 52 L49 43',cream,4);break;
 case 20:s('M18 51 L19 25 Q20 18 26 24 L29 38 L30 16 Q34 10 38 17 L39 35 L42 14 Q48 10 50 18 L51 35 L55 19 Q61 16 62 24 L59 44 L69 34 Q79 29 77 38 L61 61 L57 71 L26 68 Z',gold);l('M28 60 L59 64',red,5);break;
 case 21:s('M36 51 L82 12 L74 31 L46 57 Z',cream);s('M39 46 L82 55 L71 60 L40 53 Z','#b2c7c3');o(28,59,12,red);o(28,59,6,cream);o(37,72,10,red);o(37,72,5,cream);o(42,51,3,gold);break;
 case 22:s('M12 56 Q13 17 47 17 Q77 15 85 55 Z',blue);o(47,14,8,cream);for(let x=26;x<73;x+=12)l('M'+x+' 51 q0 -18 7 -25','#91b4b5',2);b(9,52,79,14,5,teal);break;
 case 23:l('M17 53 C8 0 88 -1 82 53',ink,10);l('M17 52 C11 7 83 8 82 52',gold,5);b(13,43,18,27,6,teal);b(70,43,18,27,6,teal);break;
 case 24:b(24,26,50,44,9,blue);b(31,15,36,14,3,ink);b(29,39,40,18,2,cream);s('M47 42 q-12 12 0 12 q11 -1 0 -12Z',blue);break;
 case 25:s('M45 67 Q5 55 12 29 Q18 11 36 21 L46 34 Q58 9 77 19 Q99 30 77 51 Z','#d5904c');l('M43 57 Q18 45 20 32 Q25 20 36 36 L45 48 Q56 23 72 26 Q86 32 68 45 L52 56',cream,4);break;
 }
}
export function makeProps(){
 return items.map(it=>{const cv=document.createElement('canvas');cv.width=192;cv.height=160;const c=cv.getContext('2d')!;c.scale(2,2);prop(c,it.id);return cv})
}
export function makeRoom(scale:number){
 const cv=document.createElement('canvas');cv.width=420*scale;cv.height=840*scale;const c=cv.getContext('2d')!;c.scale(scale,scale);
 const s=(d:string,f:string)=>shape(c,d,f,'');const l=(d:string,f:string,n=1)=>line(c,d,f,n);
 c.fillStyle='#efe1c4';c.fillRect(0,0,420,840);
 for(let x=0;x<420;x+=27){l('M'+x+' 0 v560','#dfd1b5',2);l('M'+(x+2)+' 0 v560','#f7ecd6')}
 // Porthole and the headland outside.
 dot(c,215,309,90,'#c5b38c');dot(c,211,304,89,'#406568',ink,2);dot(c,211,304,80,'#e2c28b');
 c.save();c.beginPath();c.arc(211,304,74,0,7);c.clip();c.fillStyle='#bddfd7';c.fillRect(130,220,166,166);
 dot(c,241,276,15,'#f9dda3');s('M128 325 Q158 309 176 315 L216 329 L287 306 L291 388 L130 390Z','#77a9a6');
 s('M112 330 L152 299 L173 305 L186 318 L215 326 L170 333 Z','#547c70');
 s('M155 299 L158 273 L164 272 L168 302 Z','#fbebcb');box(c,156,276,9,4,0,red);s('M154 272 L161 265 L167 272Z',red);
 s('M222 336 L234 311 L234 336 Z',cream);s('M236 319 L249 336 L236 336Z','#d88460');s('M219 339 L253 339 L247 344 L224 344Z','#496865');
 for(let i=0;i<17;i++){const x=143+(i*47)%141,y=347+(i*13)%24;l('M'+x+' '+y+' q6 2 13 0','#a2c6b7',1.5)}
 l('M187 277 q5 -3 9 2 q4 -6 8 -4','#5e7776',1.5);c.restore();
 for(let n=0;n<8;n++){const t=n*Math.PI/4;dot(c,211+84*Math.cos(t),304+84*Math.sin(t),2.6,'#dfbd7b')}
 // Peg rail, shelf, wall chart and pennant.
 box(c,-6,422,430,15,2,'#aa7954',ink);s('M0 422 L12 414 L416 414 L429 423Z','#d9b98f');
 for(const x of [30,385])s('M'+x+' 438 h18 l-18 19Z','#806249');
 c.save();c.translate(40,311);c.rotate(-.09);box(c,0,0,53,67,2,'#fcf0cf','#a49377');
 for(let i=0;i<7;i++)l('M6 '+(14+i*6)+' q10 -7 20 0 t20 -1','#a0b4a1');box(c,18,-3,15,6,0,'#af9d78');c.restore();
 s('M339 277 L374 282 L369 350 L351 337 L329 345Z','#bd7259');l('M336 276 l40 5','#806249',4);l('M345 311 l7 8 12 -15',cream,2);
 // Workbench, plank floor, two low stools, woven mat.
 s('M0 516 H420 V840 H0Z','#cda77e');for(let i=0;i<10;i++)l('M'+(-255+i*82)+' 840 l190 -313','#b38f69',1.4);
 for(let i=0;i<7;i++)l('M0 '+(545+i*53)+' l420 21','#bb986f');
 s('M-12 784 L58 645 L335 661 L414 796 L333 840 L9 840Z','#9db8a3');
 for(let i=0;i<3;i++)l('M'+(4+i*6)+' 781 L'+(64+i*3)+' '+(655+i*4)+' L326 '+(671+i*4)+' L'+(395-i*5)+' 794','#d6d5ae',2);
 box(c,19,530,15,122,2,'#99734e',ink);box(c,381,536,15,112,2,'#99734e',ink);
 s('M-9 487 L46 449 L366 449 L430 492 L430 560 L-10 560Z','#e4bc8e');
 s('M-8 543 H428 V565 H-8Z','#ad805c');l('M0 541 H420','#fae1b0',3);
 for(let i=0;i<4;i++)l('M0 '+(473+17*i)+' Q110 '+(468+17*i)+' 200 '+(471+17*i)+' T420 '+(471+17*i),'#d8ae80',1.3);
 for(const x of [19,270]){box(c,x+6,622,10,79,2,'#a5805f',ink);box(c,x+88,620,10,67,2,'#a5805f',ink);box(c,x,599,113,30,8,'#be9770',ink);box(c,x,590,113,28,8,'#e9cda1',ink)}
 // Paper grain, fixed seed.
 let seed=81;for(let i=0;i<6000;i++){seed=(1664525*seed+1013904223)>>>0;const x=seed%420;seed=(1664525*seed+1013904223)>>>0;const y=seed%840;c.fillStyle=i%2?'#6541210b':'#fff7d618';c.fillRect(x,y,1.4,.8)}
 return cv;
}
