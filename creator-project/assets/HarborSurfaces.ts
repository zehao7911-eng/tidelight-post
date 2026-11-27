// Supplemental supports are painted in the room coordinate space, below the props.
type C=CanvasRenderingContext2D;
function face(c:C,points:number[][],fill:string,stroke:string,width=1.4){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
 c.fillStyle=fill;c.fill();c.lineJoin='round';c.lineWidth=width;c.strokeStyle=stroke;c.stroke();
}
function oval(c:C,x:number,y:number,rx:number,ry:number,angle:number,color:string){
 c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*Math.PI);c.fillStyle=color;c.fill();
}
export function supports(c:C){
 c.save();
 // A tea plate follows the direction of the nearby desk edge.
 oval(c,145,454,40,11,.17,'#86563477');oval(c,144,451,40,12,.17,'#866b46');
 oval(c,144,449.5,39.5,11.7,.17,'#f7e6ba');oval(c,144,449,36,9.7,.17,'#629486');
 oval(c,144,449,33.8,8.2,.17,'#ffefd1');oval(c,144,449,29.3,6.6,.17,'#e7cfab');
 // Open parcel: floor shadow, rear lip, inner walls and visible bottom.
 oval(c,233,717,91,22,.08,'#70502f55');
 face(c,[[142,680],[254,653],[320,684],[202,715]],'#f1c18b','#875c40');
 face(c,[[148,681],[254,657],[313,684],[201,709]],'#a97651','#936440');
 face(c,[[148,681],[254,657],[254,675],[174,695]],'#cc985f','#a5744d',1);
 face(c,[[254,657],[313,684],[290,690],[254,675]],'#ae774b','#a5744d',1);
 face(c,[[174,695],[254,675],[290,690],[201,711]],'#e6b778','#bf905f',1);c.restore();
}
const left=[[142,680],[202,710],[202,743],[145,716]];
const right=[[202,710],[320,684],[317,720],[202,743]];
export function parcelFront(c:C){
 c.save();face(c,left,'#c99963','#8c5f40');face(c,right,'#e4b47a','#926744');
 face(c,[[143,679],[203,708],[203,713],[143,684]],'#f6ce96','#9d724d',.8);
 face(c,[[202,708],[320,681],[320,686],[202,714]],'#f9d4a0','#a4764c',.8);
 face(c,[[247,702],[266,698],[265,727],[247,731]],'#719f92','#608a7e',.6);
 face(c,[[277,700],[301,694],[300,708],[276,714]],'#fff0c9','#ac8960',.7);
 c.strokeStyle='#648982';c.lineWidth=1.7;c.beginPath();c.moveTo(280,705);c.lineTo(295,701);c.moveTo(280,709);c.lineTo(289,707);c.stroke();c.restore();
}
function within(x:number,y:number,p:number[][]){
 let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[u,v]=p[j];if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside;
 }return inside;
}
export function behindParcelFront(x:number,y:number){return within(x,y,left)||within(x,y,right)}

