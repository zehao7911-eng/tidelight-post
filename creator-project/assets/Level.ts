// Contact coordinates use the same 420 x 840 reference frame as the painted room.
// Furniture roots are independent. A parent id means the upper prop actually rests on another prop.
export const categories = ['Snacks','Supplies','Gadgets','Clothing','Books'];
export const quotas = [5,6,6,4,5];
export const stations={
 sill:{label:'Windowsill',origin:[74,418]}, plate:{label:'Tea saucer',origin:[144,451]},
 write:{label:'Writing desk',origin:[218,461]}, dispatch:{label:'Dispatch desk',origin:[330,489]},
 cup:{label:'Ceramic pen cup',origin:[351,464]},drawer:{label:'Open dispatch drawer',origin:[290,549]},
 upper:{label:'Upper sorting shelf',origin:[343,327]}, cubby:{label:'Lower sorting cubbies',origin:[268,396]},
 back:{label:'Chair back',origin:[40,481]}, seat:{label:'Chair seat',origin:[84,605]},
 parcel:{label:'Parcel box on the rug',origin:[231,685]}
};
type Station=keyof typeof stations;
export type Item={id:number;cat:number;name:string;x:number;y:number;width:number;angle:number;under:number[];station:Station|'bedroom'|'room';parent:number|null;reason:string;contactX:number;contactY:number;height:number;depth:number};
const parsed:Item[]=[];
function place(cat:number,name:string,station:Station,dx:number,dy:number,width:number,angle:number,lift:number,reason:string,parent:number|null=null){
 const below=parent===null?null:parsed[parent];
 const origin=below?[below.x,below.y]:stations[station].origin;
 const contactX=origin[0]+dx,contactY=origin[1]+dy;
 const depth=below?below.depth+1:0;
 parsed.push({id:parsed.length,cat,name,x:contactX,y:contactY-lift,width,angle:angle*Math.PI/180,
  under:parent===null?[]:[parent],station,parent,reason,contactX,contactY,height:lift,depth});
}
place(4,'Lighthouse Guide','write',-8,1,64,-6,5,'The desk copy lies flat beneath the tide tables.');
place(4,'Tide Tables','write',1,-5,58,4,4,'The booklet rests on the lighthouse guide, leaving the spine visible.',0);
place(2,'Cassette Player','parcel',33,-1,51,5,8,'The player lies at the back right of the parcel, beside its headphones.');
place(4,'Route Book','dispatch',0,5,66,6,5,'The route book sits by the pen cup and ink bottle.');
place(3,'Wave Scarf','back',-2,-1,81,-5,-47,'The scarf drapes over the chair back, with both ends hanging in front.');
place(3,'Knit Sweater','seat',12,1,83,4,9,'The sweater is folded on the seat with the gloves resting on its front edge.');
place(4,'Sea Atlas','parcel',-22,3,76,-8,4,'The atlas lies flat at the bottom of the box, under the camera.');
place(2,'Pocket Camera','parcel',-1,-1,58,-5,12,'The camera rests across the atlas with its lens facing out.',6);
place(1,'Paint Box','cubby',-11,-12,32,4,7,'The paint box sits just inside the edge of the middle cubby.');
place(1,'Fountain Pen','cup',4,1,56,-32,13,'The pen sits nib down in the cup. Tap the exposed cap to pick it up.');
place(1,'Pencil Case','write',5,3,55,5,5,'The pencil case covers the tide tables. A corner of the booklet sticks out.',1);
place(0,'Butter Cookie','plate',-20,0,28,-8,5,'The cookie sits on the left side of the saucer.');
place(2,'Travel Clock','sill',-44,7,40,2,14,'The clock stands on the windowsill, facing the desk.');
place(0,'Wafer Roll','parcel',-56,5,32,-5,5,'The wrapped wafer rests on the lining at the left end of the parcel box.');
place(2,'Portable Radio','upper',15,9,43,6,13,'The radio sits in the wide upper cubby with the speaker facing out.');
place(0,'Orange Candy','sill',39,-11,30,4,4,'The wrapped candy sits beside the tea tin on the windowsill.');
place(1,'Tape Dispenser','cubby',-44,-17,29,3,8,'The dispenser sits in the shallow left cubby with the tape facing out.');
place(0,'Tea Tin','sill',-2,-1,41,0,15,'The tea tin stands near the window, within reach of the saucer.');
place(2,'Flashlight','cubby',106,5,33,-2,5,'The flashlight lies sideways in the right cubby.');
place(4,'Postmark Album','drawer',1,0,45,12,3,'The album sits in the open drawer, with its front edge tucked behind the drawer lip.');
place(3,'Knit Gloves','seat',-13,1,48,-9,4,'The gloves rest on the sweater. Pick them up to uncover it.',5);
place(1,'Paper Scissors','drawer',0,0,45,4,3,'The scissors lie on the postmark album in the drawer. Lift them to reach the album.',19);
place(3,'Wool Hat','seat',18,-8,36,5,7,'The hat rests on the back right of the sweater, beside the gloves.',5);
place(2,'Headphones','parcel',4,5,47,-8,4,'The headphones rest on the cassette player, ready to ship together.',2);
place(1,'Ink Bottle','dispatch',46,-2,36,-2,13,'The bottle stands to the right of the pen cup, leaving the pen easy to reach.');
place(0,'Palmier','write',-18,1,32,6,3,'The pastry is tucked under the edge of the pencil case. Lift the case to reach it.',1);
parsed[10].under.push(25);
export const items=parsed;
// Sort within each support by stack depth, then by its footing. Hit testing walks this order backwards.
export const paintOrder=Object.keys(stations).flatMap(key=>items.filter(p=>p.station===key)
 .sort((a,b)=>a.depth-b.depth||a.contactY-b.contactY||a.id-b.id));

export type Gate={item:number;key:number};
export type Move={piece:number;from:number;lane:number;slot:number;cat:number;count:number;next?:number};

export class Round {
 readonly remaining:Set<number>;
 tray:number[]=[];
 readonly counts:number[];
 readonly active=[0,1];
 readonly queues:number[][];
 status:'play'|'won'|'lost'='play';
 private mates=new Map<number,number>();

 constructor(private pieces:Item[]=items, private targets:number[]=quotas, queues:number[][]=[[2,4],[3]],
  readonly gates:Gate[]=[], pairs:[number,number][]=[], readonly leads:Record<number,number>={}){
  this.remaining=new Set(pieces.map(p=>p.id));
  this.counts=targets.map(()=>0);
  this.queues=queues.map(lane=>lane.slice());
  for(const [a,b] of pairs){this.mates.set(a,b);this.mates.set(b,a)}
 }
 get total(){return this.counts.reduce((a,b)=>a+b,0)}
 covering(id:number){return this.pieces.find(p=>this.remaining.has(p.id)&&p.under.includes(id))}
 seal(id:number){return this.gates.find(g=>g.item===id&&this.remaining.has(g.key))}
 mate(id:number){return this.mates.get(id)}
 private individuallyBlocked(id:number){return Boolean(this.covering(id)||this.seal(id))}
 blocked(id:number){
  const other=this.mate(id);
  return this.individuallyBlocked(id)||(other!==undefined&&this.remaining.has(other)&&this.individuallyBlocked(other));
 }
 leadPending(cat:number){return this.leads[cat]!==undefined&&this.counts[cat]===0}
 accepts(id:number){
  const cat=this.pieces[id].cat;
  return this.active.includes(cat)&&(!this.leadPending(cat)||this.leads[cat]===id);
 }
 private receive(id:number,from:number,moves:Move[]){
  const cat=this.pieces[id].cat,lane=this.active.indexOf(cat),count=++this.counts[cat];
  const next=count===this.targets[cat]?(this.queues[lane].shift()??-1):undefined;
  if(next!==undefined)this.active[lane]=next;
  moves.push({piece:id,cat,count,lane,from,next,slot:-1});
 }
 pick(id:number):Move[]{
  if(this.status!=='play'||!this.remaining.has(id)||this.blocked(id))return [];
  const mate=this.mates.get(id),batch=[id],moves:Move[]=[];
  if(mate!==undefined&&this.remaining.has(mate))batch.push(mate);
  for(const piece of batch){
   this.remaining.delete(piece);
   if(this.accepts(piece))this.receive(piece,-1,moves);
   else{
    moves.push({piece,from:-1,lane:-1,slot:this.tray.length,cat:this.pieces[piece].cat,count:0});
    this.tray.push(piece);
   }
  }
  let slot:number;
  while((slot=this.tray.findIndex(piece=>this.accepts(piece)))>=0){
   const [piece]=this.tray.splice(slot,1);this.receive(piece,slot,moves);
  }
  if(this.total===this.pieces.length)this.status='won';
  else if(this.tray.length>=5)this.status='lost';
  return moves;
 }
}
