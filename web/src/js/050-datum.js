/* ===================== DATUM ===================== */
const DPHASES = [
  {n:1,name:'Foundation',goal:'Turn DATUM from an idea into a clearly defined brand.',objective:'Define DATUM: philosophy, brand identity, customer.',outcomes:['Finalize the meaning and philosophy behind DATUM','Lock the visual direction: Organic × Structural','Develop the logo, wordmark, typography, and brand system','Define the ideal customer and what DATUM stands for','Create a basic startup budget and business structure'],tasks:['Write final brand manifesto','Build master Pinterest / inspiration board','Create 50+ logo and wordmark explorations','Select final logo system','Define brand colors + typography','Create customer profile','Research business name availability + trademark conflicts','Choose business structure and dedicated business finances'],gate:'I can explain what DATUM is, who it is for, and why it exists in under 60 seconds.'},
  {n:2,name:'Product + Craft',goal:'Develop the skill and product quality needed to sell confidently.',objective:'Learn to physically make excellent grillz: wax carving, casting workflow, finishing, QC.',milestone:'First outsourced sterling-silver casting of your best wax prototype',outcomes:['A repeatable grillz design process','A growing digital design library','First physical prototypes','Understanding of impressions, casting, finishing, fit, and materials'],tasks:['Use iPad + Procreate for daily concept sketching','Learn jewelry CAD','Study dental anatomy and safe impression workflows','Research casting and production partners','Design 25 grillz concepts','Select 5 concepts for prototype development','Document material costs and production time','Create a quality-control checklist'],krs:[['Working dental stone model poured from a practice impression',''],['3 complete wax grill patterns carved to margin-fit standard',''],['First outsourced sterling casting received','2026-10-31'],['One casting hand-finished and polished to a standard you\'d photograph',''],['Written QC checklist (v1) exists in SOPs','']],gate:'At least 3–5 physical pieces I would proudly put my name on.'},
  {n:3,name:'Brand + Audience',goal:'Make people recognize DATUM before aggressively selling.',objective:'Build content, visual identity, audience and early interest.',outcomes:['Consistent visual identity','Portfolio of strong designs','Content documenting the process','Early community of people interested in the work'],tasks:['Secure Instagram / TikTok / website handles','Create launch landing page','Shoot sketches, prototypes, materials, and process','Develop content pillars: design / process / philosophy / styling','Post consistently','Use modeling + creative network for early shoots','Build collaborator list','Collect emails / inquiries from interested customers'],gate:'People outside my immediate circle begin asking when they can buy.'},
  {n:4,name:'Launch + Sales',goal:'Turn attention into a controlled first wave of paying customers.',objective:'Introduce controlled commissions and begin generating revenue.',outcomes:['Clear pricing','Deposit + consultation workflow','First paid commissions','Customer photos, feedback, and testimonials','Proof that the business model works'],tasks:['Create pricing formula','Set deposit and cancellation policies','Build consultation + measurement workflow','Create order tracker','Open limited commission slots','Photograph every finished piece','Ask for reviews and referrals','Track revenue, cost, margin, and turnaround time'],gate:'Complete 10 paid orders with consistent quality and positive margins.'},
  {n:5,name:'Systemize + Reinvest',goal:'Stop operating like a side hustle and build repeatable systems.',objective:'SOPs, financial tracking, suppliers, production systems, reinvestment.',outcomes:['Documented SOPs','Reliable suppliers','Clear financial tracking','Profits reinvested into higher-quality tools and production'],tasks:['Write SOPs for quotes, orders, design approval, production, QC, delivery','Create supplier database','Track COGS and gross margin by product','Create monthly P&L review','Set reinvestment percentage','Upgrade equipment only when justified by demand','Improve packaging and customer experience','Automate repetitive admin where possible'],gate:'DATUM can handle increasing orders without quality or organization collapsing.'},
  {n:6,name:'Scale DATUM',goal:'Evolve DATUM from a grillz business into a recognizable design house.',objective:'Expand beyond grillz into collections and a larger design house.',outcomes:['Signature design language','Expanded jewelry categories','Collections instead of only commissions','Collaborations and editorial recognition','A brand that can exist beyond me personally'],tasks:['Launch rings / pendants / earrings after grillz foundation is strong','Develop named seasonal or concept collections','Create signature motifs unique to DATUM','Collaborate with artists, designers, stylists, and musicians','Explore pop-ups and retail partnerships','Build a small production / creative team when justified','Protect key trademarks and original designs','Keep experimental work central to the brand'],gate:'Customers recognize a DATUM piece without needing to see the logo.'},
];
const DSYSTEMS = [['Design Library','Sketches · CAD · prototypes · materials · collection ideas'],['Finance','Startup budget · costs · pricing · margins · taxes · reinvestment'],['Content','Mood boards · shoots · posting calendar · campaigns · archive'],['Customers','Leads · consultations · orders · measurements · reviews · referrals'],['Suppliers','Metals · stones · casting · packaging · equipment · lead times'],['Learning','Jewelry theory · CAD · fabrication · setting · finishing · business']];
const PSTAGES = [['wax','Wax','🕯️'],['cast','Casting','🔥'],['finishing','Finishing','✨'],['qc','QC','🔍'],['complete','Complete','✅']];
const OSTAGES = [['inquiry','Inquiry'],['deposit','Deposit'],['in-production','In production'],['delivered','Delivered'],['closed','Closed']];
const QC_ITEMS = ['Fit seats fully on model','Margins clean and even','No pits / porosity','Surfaces polished, no stray scratches','Thickness within target'];
const BUCKETS = ['Workspace','Lighting','Wax Work','Model Making','Measurement','Finishing','Safety','Practice','Production','Packaging','Other'];
const ECATS = ['equipment','consumable','casting','metal','packaging','other'];

function seedDatum(){
  const ex = (name,bucket,cat,planned,status,actual,date,vendor,note,boughtFor) => ({id:uid(),name,bucket,cat,planned,status,actual:actual??null,date:date||'',vendor:vendor||'',note:note||'',boughtFor:boughtFor||'',phase:2});
  return {
    phases:{1:{status:'complete',tasks:{},gate:true},2:{status:'active',tasks:{},krs:{},gate:false},3:{status:'upcoming',tasks:{}},4:{status:'upcoming',tasks:{}},5:{status:'upcoming',tasks:{}},6:{status:'upcoming',tasks:{}}},
    designs:[{id:'D-001',name:'OG',collection:'The Start',status:'in-prototype',date:'2026-08-21',concept:''}],
    prototypes:[{id:'P-001',name:'OG',design:'D-001',collection:'The Start',status:'wax',started:'2026-08-21',completed:'',material:'wax',caster:'',hours:0,result:'',qc:{},log:[],problems:'',lessons:''}],
    expenses:[
      ex('Workbench (sturdy table)','Workspace','equipment',110,'purchased',130,'2026-08-21','Amazon','Stable surface for wax carving and later finishing'),
      ex('Bench pin (solid block)','Workspace','equipment',10,'purchased',20,'2026-08-21','','Supports hand carving, filing, and shaping'),
      ex('Workbench lamp','Lighting','consumable',22,'purchased',25,'2026-08-24','Home Depot',''),
      ex('Electric wax pen','Wax Work','equipment',50,'purchased',50,'2026-08-21','Otto Frei','Heat, place, join, and smooth wax — starter adjustable dental waxer'),
      ex('Jewelry / dental casting wax','Wax Work','consumable',26,'purchased',25,'2026-08-21','Otto Frei','Build the physical grill pattern that will be cast in metal'),
      ex('X-Acto scalpel + blades','Wax Work','equipment',10,'planned',null,'','','Fine trimming and detail work'),
      ex('Dental typodont teeth model','Practice','equipment',29,'purchased',29,'2026-08-21','DN Dental Supply','Fake customer for learning impressions safely'),
      ex('Dental impression material + tray','Model Making','consumable',25,'purchased',35,'2026-08-24','DN Dental Supply','Negative impression of the practice teeth'),
      ex('Dental vibration plate','Model Making','consumable',45,'purchased',45,'2026-08-24','',''),
      ex('Dental stone','Model Making','consumable',20,'purchased',20,'2026-08-24','','Pour a durable positive working model from the impression','P-001'),
      ex('Digital calipers','Measurement','equipment',23,'purchased',23,'2026-08-21','','Measure dimensions and wax thickness'),
      ex('Dremel Stylo rotary tool','Finishing','equipment',40,'purchased',40,'2026-08-21','Dremel / ModusLink','Shape, sand, and polish cast metal pieces'),
      ex('Needle file set','Finishing','equipment',7,'purchased',7,'2026-08-21','','Refine wax; later useful for metal cleanup'),
      ex('Rotary burs + accessories','Finishing','consumable',20,'planned',null,'','','Grinding and detailed shaping of castings'),
      ex('Sandpaper assortment','Finishing','consumable',10,'planned',null,'','','Progressive surface finishing'),
      ex('Felt polishing wheels + cones','Finishing','consumable',10,'planned',null,'','','Carry polishing compound and reach small areas'),
      ex('Sunshine polishing cloth','Finishing','consumable',3,'planned',null,'','','Final hand polish and touch-up'),
      ex('Gloves','Safety','consumable',10,'purchased',10,'2026-08-24','',''),
      ex('N95 respirators','Safety','consumable',31,'purchased',15,'','','Particle protection for dusty bench work'),
      ex('First sterling casting fund','Production','casting',100,'planned',null,'','','Turn best wax prototype into a metal test piece — allowance; quote will vary'),
    ],
    orders:[], contacts:[], learning:[], runs:[],
    pricing:{rate:40, margin:0.35, metal:60, casting:35, consum:10, hours:4},
  };
}
function ensureDatum(){ if(!S.datum) S.datum = seedDatum(); return S.datum; }
let dView = 'roadmap';

const dSpent = () => ensureDatum().expenses.filter(e=>e.status==='purchased').reduce((a,e)=>a+(+e.actual||0),0);
const dPlanned = () => ensureDatum().expenses.reduce((a,e)=>a+(+e.planned||0),0);
const dRevenue = () => ensureDatum().orders.filter(o=>o.status==='delivered'||o.status==='closed').reduce((a,o)=>a+(+o.price||0),0);
const dActivePhase = () => { const D=ensureDatum(); return DPHASES.find(p=>D.phases[p.n]?.status==='active') || DPHASES[1]; };
const phasePct = n => { const D=ensureDatum(), p=DPHASES[n-1], t=D.phases[n]?.tasks||{}; const done=p.tasks.filter((_,i)=>t[i]).length; return p.tasks.length? done/p.tasks.length : 0; };
function syncDatumKRs(){ // Datum numbers → quarter KRs
  const q=S.quarters[THIS_Q]; if(!q) return; const o=q.objectives.find(o=>o.track==='grillz'); if(!o) return;
  const D=ensureDatum(); const paid=D.orders.filter(o=>['deposit','in-production','delivered','closed'].includes(o.status)).length;
  const k1=o.krs.find(k=>/paid orders/i.test(k.text)&&!k.src); if(k1) k1.current=paid;
  const k2=o.krs.find(k=>/revenue/i.test(k.text)&&!k.src); if(k2) k2.current=Math.round(dRevenue());
  const k3=o.krs.find(k=>/own set/i.test(k.text)); if(k3 && D.prototypes.some(p=>p.status==='complete')) k3.current=1;
}

