type C=CanvasRenderingContext2D;
type Point={x:number;y:number};
const pastels=['#fff4ad','#ffc8ce','#bbefd5','#ddcaff','#fff9e7'];
export const liftTime=.105;
export const clamp01=(n:number)=>Math.max(0,Math.min(1,n));
export const smooth=(n:number)=>{const t=clamp01(n);return t*t*(3-2*t)};

// After stretching away from its support, the parcel crests above the opening and drops inside.
export function deliveryPoint(origin:Point,tx:number,ty:number,t:number,toBag:boolean):Point{
 const crest=toBag?.72:.83;
 const height=toBag?39:13;
 if(t>=crest){
  const fall=clamp01((t-crest)/(1-crest));
  return {x:tx,y:ty-height+height*fall*fall};
 }
 const u=clamp01(t/crest),v=1-u;
 const dx=tx-origin.x,dy=ty-origin.y;
 const reach=Math.min(100,Math.abs(dy)*.3+14);
 return {
  x:v*v*v*origin.x+3*v*v*u*(origin.x+dx*.14)+3*v*u*u*(tx-dx*.055)+u*u*u*tx,
  y:v*v*v*origin.y+3*v*v*u*(origin.y-reach)+(3*v*u*u+u*u*u)*(ty-height)
 };
}

export function sparkle(c:C,x:number,y:number,r:number,color:string,rotation=0){
 c.save();c.translate(x,y);c.rotate(rotation);c.beginPath();c.moveTo(0,-r);
 c.quadraticCurveTo(r*.14,-r*.18,r*.82,0);c.quadraticCurveTo(r*.13,r*.16,0,r);
 c.quadraticCurveTo(-r*.13,r*.16,-r*.82,0);c.quadraticCurveTo(-r*.13,-r*.16,0,-r);
 c.fillStyle=color;c.fill();c.restore();
}

export function pickupCheck(c:C,x:number,y:number,age:number){
 if(age<.07||age>.50)return;
 const t=clamp01((age-.07)/.43);
 c.save();c.translate(x,y-5-5*t);c.globalAlpha=1-smooth((t-.64)/.36);
 const b=.55+.58*smooth(t/.21)-.13*smooth((t-.21)/.19);c.scale(b,b);
 c.beginPath();c.moveTo(-6,0);c.lineTo(-1,5);c.lineTo(8,-6);
 c.lineCap='round';c.lineJoin='round';c.strokeStyle='#fff8da';c.lineWidth=5.5;c.stroke();
 c.strokeStyle='#42a566';c.lineWidth=3;c.stroke();
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2+.45,r=9+9*t;
  sparkle(c,Math.cos(a)*r,Math.sin(a)*r,2.3*(1-t),pastels[i],a);
 }
 c.restore();
}

export function trail(c:C,origin:Point,tx:number,ty:number,t:number,seed:number){
 c.save();
 for(let i=0;i<10;i++){
  const n=i/10,u=t-.014-i*.016;if(u<=0)break;
  const p=deliveryPoint(origin,tx,ty,u,true);
  const angle=seed*2.37+i*2.41,spread=1+6*n;
  c.globalAlpha=(1-.75*n)*Math.min(1,(1-t)*8);
  sparkle(c,p.x+Math.cos(angle)*spread,p.y+Math.sin(angle)*spread,3.9-2.35*n,pastels[(i+seed)%5],angle*.15);
 }
 c.restore();
}

// Positive values compress the receiver. The small negative lobe gives it a single rebound.
export function impact(age:number){
 if(age<0||age>=.28)return 0;
 const t=age/.28;
 return Math.sin(t*Math.PI*2)*Math.pow(1-t,1.75);
}

export function basketGlints(c:C,x:number,y:number,age:number,seed:number){
 if(age<0||age>.28)return;
 const t=age/.28;
 c.save();c.globalAlpha=Math.sin(Math.PI*Math.min(1,t*1.3))*(1-t*.42);
 for(let i=0;i<5;i++){
  const a=Math.PI*(1.12+i*.18),d=11+t*(17+i%2*5);
  sparkle(c,x+Math.cos(a)*d,y+Math.sin(a)*d,(2.7+i%2*1.6)*(1-t*.55),pastels[(i+seed)%5],i*.22);
 }
 c.restore();
}
