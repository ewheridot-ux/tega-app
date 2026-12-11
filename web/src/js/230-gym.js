/* ===================== GYM · Fitbod copy · b157 ===================== */
const GMUS = {chest:'Chest', shoulders:'Shoulders', back:'Back', biceps:'Biceps', triceps:'Triceps', abs:'Abs', quads:'Quads', hamstrings:'Hamstrings', glutes:'Glutes', calves:'Calves'};
const GMC = {chest:'#ff6b6b', shoulders:'#ffa94d', back:'#4dabf7', biceps:'#9775fa', triceps:'#f783ac', abs:'#ffd43b', quads:'#38d9a9', hamstrings:'#20c997', glutes:'#e599f7', calves:'#74c0fc'};
const GEQ = {bb:'Barbell', db:'Dumbbells', bench:'Bench', rack:'Squat rack', cable:'Cable machine', machine:'Machines', pullup:'Pull-up bar', kb:'Kettlebells', band:'Bands', cardio:'Cardio machines', bw:'Bodyweight', hyd:'Hydraulic arm trainer'};
const GPORT = new Set(['hyd']); /* b333: portable gear you own goes in every gym profile (travel included) */
const GEQI = {bb:'🏋️', db:'🔩', cable:'🪢', machine:'⚙️', pullup:'🧗', kb:'🔔', band:'➰', bw:'🤸', cardio:'🚴', bench:'🛋️', rack:'🏗️', hyd:'🦾'};
const GPROF = {full:['bb','db','bench','rack','cable','machine','pullup','kb','band','cardio','bw'], db:['db','bench','bw','band'], home:['bw','band','pullup'], hotel:['db','bench','bw','cardio']};
// id, name, equipment, primary, secondary, kind (c compound · i isolation · t timed hold · cardio · stretch), base lb, increment, per-side, cue
const GX_RAW = [
 ['bb_bench','Barbell Bench Press','bb bench','chest','triceps shoulders','c',135,5,0,'Shoulder blades pinned, bar to mid-chest, press up and slightly back. Feet planted.'],
 ['db_bench','Dumbbell Bench Press','db bench','chest','triceps shoulders','c',50,5,0,'Elbows ~45° from your sides, lower until a deep chest stretch, press and squeeze.'],
 ['incl_db','Incline Dumbbell Press','db bench','chest shoulders','triceps','c',45,5,0,'Bench at 30°. Lower to upper chest, press up over your collarbones. Builds the upper-chest shelf.'],
 ['incl_bb','Incline Barbell Press','bb bench','chest shoulders','triceps','c',115,5,0,'Bench at 30°, touch high on the chest, keep wrists stacked over elbows.'],
 ['m_chest','Machine Chest Press','machine','chest','triceps shoulders','c',110,5,0,'Handles at mid-chest height. Press out, control the return for 2 seconds.'],
 ['cable_fly','Cable Fly','cable','chest','','i',25,5,0,'Soft elbows, hug a big tree, squeeze hands together at chest height.'],
 ['pec_deck','Pec Deck','machine','chest','','i',90,5,0,'Chest up, bring the pads together with your elbows, slow on the way back.'],
 ['db_fly','Dumbbell Fly','db bench','chest','','i',25,5,0,'Slight elbow bend locked, open wide to a stretch, close in an arc.'],
 ['pushup','Push-Up','bw','chest','triceps shoulders','c',0,0,0,'Body in one straight line, chest to an inch off the floor, full lockout.'],
 ['dips','Dips','bw','chest triceps','shoulders','c',0,0,0,'Lean forward slightly for chest, lower until shoulders are just below elbows.'],
 ['ohp','Overhead Press','bb rack','shoulders','triceps','c',85,5,0,'Squeeze glutes, press the bar past your face then push your head through.'],
 ['db_sp','Seated Dumbbell Shoulder Press','db bench','shoulders','triceps','c',40,5,0,'Back against the pad, dumbbells to ear height, press up without clanking.'],
 ['arnold','Arnold Press','db','shoulders','triceps','c',30,5,0,'Start palms facing you, rotate out as you press. Hits all three delt heads.'],
 ['m_sp','Machine Shoulder Press','machine','shoulders','triceps','c',80,5,0,'Seat so handles start at shoulder height. Press, control down.'],
 ['lat_raise','Dumbbell Lateral Raise','db','shoulders','','i',15,5,0,'Lead with elbows, raise to shoulder height, pinkies slightly up. The width-builder.'],
 ['c_lat_raise','Cable Lateral Raise','cable','shoulders','','i',10,5,1,'Cable from low pulley across your body, raise out to the side, constant tension.'],
 ['rear_fly','Reverse Dumbbell Fly','db','shoulders','back','i',15,5,0,'Hinge forward, arms wide, squeeze the backs of your shoulders.'],
 ['face_pull','Face Pull','cable','shoulders','back','i',40,5,0,'Rope at eye level, pull to your forehead, elbows high, thumbs back.'],
 ['pike_pu','Pike Push-Up','bw','shoulders','triceps','c',0,0,0,'Hips high, lower your head toward the floor between your hands.'],
 ['band_apart','Band Pull-Apart','band','shoulders','back','i',0,0,0,'Arms straight, pull the band to your chest, squeeze shoulder blades.'],
 ['pullup','Pull-Up','pullup','back','biceps','c',0,0,0,'Overhand grip, pull chest to the bar, full hang at the bottom.'],
 ['chinup','Chin-Up','pullup','back biceps','','c',0,0,0,'Underhand grip, chin over the bar, control the way down.'],
 ['pulldown','Lat Pulldown','cable','back','biceps','c',120,5,0,'Lean back slightly, pull the bar to your upper chest, elbows to your pockets.'],
 ['bb_row','Barbell Row','bb','back','biceps','c',115,5,0,'Hinge to 45°, pull the bar to your belly button, squeeze 1 second.'],
 ['db_row','One-Arm Dumbbell Row','db bench','back','biceps','c',50,5,1,'Hand and knee on the bench, row to your hip, don’t twist.'],
 ['cs_row','Chest-Supported Dumbbell Row','db bench','back','biceps shoulders','c',40,5,0,'Chest on an incline bench, row both dumbbells, squeeze shoulder blades.'],
 ['cable_row','Seated Cable Row','cable','back','biceps','c',120,5,0,'Tall chest, pull the handle to your stomach, shoulders down and back.'],
 ['sa_pulldown','Straight-Arm Pulldown','cable','back','','i',40,5,0,'Arms straight, sweep the bar to your thighs using your lats.'],
 ['inv_row','Inverted Row','bw pullup','back','biceps','c',0,0,0,'Body straight under a bar, pull your chest up to it.'],
 ['band_row','Band Row','band','back','biceps','c',0,0,0,'Anchor the band, pull to your ribs, squeeze.'],
 ['bb_curl','Barbell Curl','bb','biceps','','i',65,5,0,'Elbows pinned, curl up, lower slowly. No swinging.'],
 ['db_curl','Dumbbell Curl','db','biceps','','i',25,5,0,'Turn palms up as you curl, squeeze at the top.'],
 ['hammer','Hammer Curl','db','biceps','','i',25,5,0,'Palms facing in, curl to the shoulder. Thickens the arm.'],
 ['incl_curl','Incline Dumbbell Curl','db bench','biceps','','i',20,5,0,'Lie back on a 45° bench, arms hanging, curl without moving elbows.'],
 ['cable_curl','Cable Curl','cable','biceps','','i',40,5,0,'Constant tension, elbows still, squeeze at the top.'],
 ['band_curl','Band Curl','band','biceps','','i',0,0,0,'Stand on the band, curl up, slow down.'],
 ['hyd_press','Hydraulic Chest Press','hyd','chest','triceps','c',0,0,0,'Handles at chest height, press straight out, 2 s out and 2 s back. Set the dial, log reps.','twister arm exerciser chest press'],
 ['hyd_fly','Hydraulic Chest Squeeze','hyd','chest','shoulders','i',0,0,0,'Arms wide, elbows soft, squeeze the handles together in front of you and hold 1 s.','twister arm exerciser chest squeeze'],
 ['hyd_ohp','Hydraulic Overhead Squeeze','hyd','shoulders','triceps','c',0,0,0,'Trainer overhead, squeeze the handles together, ribs down, no arching.','twister arm exerciser overhead press shoulders'],
 ['hyd_curl','Hydraulic Curl','hyd','biceps','','i',0,0,0,'One handle braced on your thigh, curl the other up, elbow still.','twister arm exerciser bicep curl'],
 ['hyd_twist','Hydraulic Bend','hyd','chest','biceps','i',0,0,0,'Hold it like a bow at chest height and bend it closed — slow both ways.','power twister bar bend chest exercise'],
 ['pushdown','Rope Pushdown','cable','triceps','','i',50,5,0,'Elbows glued to your sides, push down and spread the rope at the bottom.'],
 ['oh_ext','Overhead Dumbbell Extension','db','triceps','','i',40,5,0,'One dumbbell in both hands overhead, lower behind your head, extend.'],
 ['skull','Skull Crusher','bb bench','triceps','','i',55,5,0,'Lower the bar to your forehead, elbows pointing up, extend.'],
 ['cg_bench','Close-Grip Bench Press','bb bench','triceps','chest','c',115,5,0,'Hands shoulder-width, elbows tucked, press.'],
 ['bench_dip','Bench Dip','bw bench','triceps','','i',0,0,0,'Hands on the bench behind you, lower until elbows hit 90°.'],
 ['diamond','Diamond Push-Up','bw','triceps','chest','c',0,0,0,'Hands together under your chest in a diamond, elbows close.'],
 ['squat','Back Squat','bb rack','quads glutes','hamstrings abs','c',155,5,0,'Brace, sit between your heels, knees track over toes, drive up.'],
 ['goblet','Goblet Squat','db','quads glutes','abs','c',50,5,0,'Hold a dumbbell at your chest, sit down tall, elbows inside knees.'],
 ['leg_press','Leg Press','machine','quads glutes','hamstrings','c',270,10,0,'Feet shoulder-width, lower until knees hit 90°, don’t lock out hard.'],
 ['bulgarian','Bulgarian Split Squat','db bench','quads glutes','hamstrings','c',30,5,1,'Rear foot on the bench, drop straight down, front knee over toes.'],
 ['lunge','Walking Lunge','db','quads glutes','hamstrings','c',30,5,1,'Long steps, back knee kisses the floor, stay tall.'],
 ['step_up','Dumbbell Step-Up','db bench','quads glutes','','c',25,5,1,'Drive through the top foot, don’t push off the bottom one.'],
 ['leg_ext','Leg Extension','machine','quads','','i',90,5,0,'Pause 1 second at the top, lower slowly.'],
 ['bw_squat','Bodyweight Squat','bw','quads glutes','','c',0,0,0,'Arms out, sit back and down, full depth.'],
 ['rdl','Romanian Deadlift','bb','hamstrings glutes','back','c',135,5,0,'Soft knees, push hips back, bar slides down your thighs to mid-shin.'],
 ['db_rdl','Dumbbell Romanian Deadlift','db','hamstrings glutes','back','c',50,5,0,'Hinge at the hips, dumbbells close to your legs, feel the hamstring stretch.'],
 ['deadlift','Deadlift','bb','hamstrings glutes back','quads','c',185,10,0,'Bar over mid-foot, flat back, push the floor away, lock hips out.'],
 ['leg_curl','Lying Leg Curl','machine','hamstrings','','i',80,5,0,'Hips down on the pad, curl heels to glutes, slow down.'],
 ['sl_rdl','Single-Leg Dumbbell RDL','db','hamstrings glutes','','c',30,5,1,'Balance on one leg, hinge until your torso is level, stand tall.'],
 ['hip_thrust','Barbell Hip Thrust','bb bench','glutes','hamstrings','c',185,10,0,'Upper back on the bench, chin tucked, drive hips up and squeeze 1 second.'],
 ['db_thrust','Dumbbell Hip Thrust','db bench','glutes','hamstrings','c',60,5,0,'Dumbbell on your hips, drive up, squeeze glutes.'],
 ['bridge','Glute Bridge','bw','glutes','hamstrings','i',0,0,0,'On your back, feet flat, lift hips and squeeze.'],
 ['kickback','Cable Kickback','cable','glutes','','i',20,5,1,'Ankle strap, kick back and up, don’t arch your lower back.'],
 ['abductor','Hip Abduction Machine','machine','glutes','','i',90,5,0,'Lean slightly forward, push knees out, control back.'],
 ['kb_swing','Kettlebell Swing','kb','glutes hamstrings','back','c',35,5,0,'Hike the bell back, snap hips forward, bell floats to chest height.'],
 ['calf_m','Standing Calf Raise','machine','calves','','i',120,10,0,'Full stretch at the bottom, pause at the top.'],
 ['calf_db','Dumbbell Calf Raise','db','calves','','i',40,5,0,'Balls of feet on a step, rise high, lower slow.'],
 ['calf_bw','Single-Leg Calf Raise','bw','calves','','i',0,0,1,'On a step, one foot, full range.'],
 ['hlr','Hanging Leg Raise','pullup','abs','','i',0,0,0,'Hang, raise legs to hip height or higher, no swinging.'],
 ['cable_crunch','Cable Crunch','cable','abs','','i',70,5,0,'Kneel, rope by your head, crunch elbows to knees.'],
 ['plank','Plank','bw','abs','','t',0,0,0,'Elbows under shoulders, squeeze glutes, straight line.'],
 ['dead_bug','Dead Bug','bw','abs','','i',0,0,0,'Lower back flat, extend opposite arm and leg slowly.'],
 ['bicycle','Bicycle Crunch','bw','abs','','i',0,0,0,'Elbow to opposite knee, slow and controlled.'],
 ['russian','Russian Twist','bw','abs','','i',0,0,0,'Lean back, feet up if you can, rotate side to side.'],
 ['side_plank','Side Plank','bw','abs','','t',0,0,1,'Elbow under shoulder, hips high, hold each side.'],
 ['treadmill','Incline Treadmill Walk','cardio','','','cardio',0,0,0,'12% incline, 3 mph. Low-impact fat burn that keeps your legs fresh.'],
 ['bike','Stationary Bike','cardio','','','cardio',0,0,0,'Steady pace you could hold a conversation at.'],
 ['stairs','Stair Climber','cardio','','','cardio',0,0,0,'Tall posture, don’t lean on the rails.'],
 ['rope','Jump Rope','bw','','','cardio',0,0,0,'Light bounces on the balls of your feet. Intervals: 40s on, 20s off.'],
 ['st_chest','Doorway Chest Stretch','bw','chest','','stretch',0,0,0,'Forearm on a door frame, lean through gently.'],
 ['st_lat','Lat Stretch','bw','back','','stretch',0,0,1,'Grab something at hip height, sink hips back.'],
 ['st_shoulder','Cross-Body Shoulder Stretch','bw','shoulders','','stretch',0,0,1,'Pull your arm across your chest.'],
 ['st_quad','Standing Quad Stretch','bw','quads','','stretch',0,0,1,'Heel to glute, knees together.'],
 ['st_ham','Hamstring Stretch','bw','hamstrings','','stretch',0,0,1,'Leg on a bench, hinge forward with a flat back.'],
 ['st_glute','Figure-4 Glute Stretch','bw','glutes','','stretch',0,0,1,'On your back, ankle over knee, pull the leg in.'],
 ['st_tri','Overhead Triceps Stretch','bw','triceps','','stretch',0,0,1,'Hand behind your head, gently push the elbow down.'],
 ['st_abs','Cobra Stretch','bw','abs','','stretch',0,0,0,'Lie face down, press up through your hands, hips stay down.'],
 ['st_hipflex','Kneeling Hip Flexor Stretch','bw','glutes','quads','stretch',0,0,1,'Back knee down, tuck your pelvis, shift forward until the front of the hip opens.'],
 ['st_pigeon','Pigeon Stretch','bw','glutes','','stretch',0,0,1,'Front shin across, back leg long, fold over the front leg and breathe.'],
 ['st_calf','Wall Calf Stretch','bw','calves','','stretch',0,0,1,'Hands on a wall, back heel down, lean in.'],
 ['st_bicep','Wall Biceps Stretch','bw','biceps','','stretch',0,0,1,'Palm flat on a wall behind you, turn your chest away.'],
 ['st_child','Child’s Pose','bw','back','shoulders','stretch',0,0,0,'Knees wide, reach long, sink your hips to your heels.'],
 ['st_neck','Neck & Upper Trap Stretch','bw','shoulders','','stretch',0,0,1,'Ear to shoulder, gently press with the same-side hand.'],
 ['wu_jacks','Jumping Jacks','bw','quads','shoulders calves','stretch',0,0,0,'Easy pace — just get warm and breathing.'],
 ['wu_armcirc','Arm Circles','bw','shoulders','chest back','stretch',0,0,0,'Small to big circles forward, then backward.'],
 ['wu_bandpa','Band Pull-Apart','band','back','shoulders','stretch',0,0,0,'Arms straight, pull the band to your chest, squeeze shoulder blades.'],
 ['wu_scappu','Scapular Push-Up','bw','chest','shoulders back','stretch',0,0,0,'Plank, arms locked — let your chest sink between your shoulders, then push away.'],
 ['wu_catcow','Cat-Cow','bw','back','abs','stretch',0,0,0,'On all fours, round up then arch, slow with your breath.'],
 ['wu_tspine','Thoracic Rotation','bw','back','shoulders','stretch',0,0,1,'On all fours, hand behind your head, rotate the elbow to the ceiling.'],
 ['wu_legswing','Leg Swings','bw','hamstrings','glutes quads','stretch',0,0,1,'Hold a wall, swing front-to-back, then side-to-side.'],
 ['wu_bwsquat','Bodyweight Squat','bw','quads','glutes','stretch',0,0,0,'Slow reps, sit deep, chest up.'],
 ['wu_glutebr','Glute Bridge','bw','glutes','hamstrings','stretch',0,0,0,'Drive through your heels, squeeze at the top.'],
 ['wu_wgs','World’s Greatest Stretch','bw','hamstrings','glutes back','stretch',0,0,1,'Lunge, elbow to instep, then rotate that arm to the ceiling.'],
 ['wu_inchworm','Inchworm','bw','hamstrings','abs shoulders','stretch',0,0,0,'Fold down, walk your hands out to a plank, walk back.'],
 ['wu_wristcirc','Wrist & Elbow Circles','bw','biceps','triceps','stretch',0,0,0,'Loosen wrists and elbows both directions.'],
];
const GX = Object.fromEntries(GX_RAW.map(([id,n,eq,p,s,k,base,inc,side,cue,vq])=>[id,{id,n,eq:eq.split(' '),p:p?p.split(' '):[],s:s?s.split(' '):[],k,base,inc,side,cue,vq}]));
/* b334: how-to video for an exercise — its own search words if it has them, else name + form */
const gVidUrl = x => 'https://www.youtube.com/results?search_query='+encodeURIComponent(GX[x].vq||GX[x].n+' proper form');
const gLift = x => ['c','i'].includes(GX[x]?.k);
// goals: rep targets rotate through the cycle (Fitbod's mStrength-style undulation), rest seconds
const GGOAL = {lean:{n:'Lean & toned', cyc:[10,12,8], iso:[12,15,12], sets:3, rc:75, ri:60},
  muscle:{n:'Build muscle', cyc:[8,10,12], iso:[10,12,15], sets:4, rc:90, ri:60},
  strength:{n:'Get stronger', cyc:[5,3,6], iso:[8,10,8], sets:5, rc:150, ri:75},
  body:{n:'Bodybuilding', cyc:[8,12,10], iso:[12,15,10], sets:4, rc:90, ri:60},
  fit:{n:'General fitness', cyc:[12,10,15], iso:[12,15,15], sets:3, rc:60, ri:45}};
const GPRI = {lean:{shoulders:1.3,back:1.2,abs:1.15,chest:1.1,biceps:1,triceps:1,glutes:1,quads:.9,hamstrings:.9,calves:.55}, muscle:{chest:1.15,back:1.15,shoulders:1.15,quads:1.1,biceps:1,triceps:1,hamstrings:1,glutes:1,abs:.8,calves:.6}, strength:{quads:1.2,back:1.2,chest:1.2,hamstrings:1.1,glutes:1,shoulders:1,triceps:.8,biceps:.7,abs:.8,calves:.5}, body:{chest:1.15,back:1.15,shoulders:1.2,quads:1.05,biceps:1.05,triceps:1.05,hamstrings:1,glutes:1,abs:.9,calves:.8}, fit:{quads:1,back:1,chest:1,shoulders:1,glutes:1,hamstrings:1,abs:1,biceps:.8,triceps:.8,calves:.6}};
const GFOCUS = {shoulders:['shoulders'], chest:['chest'], back:['back'], arms:['biceps','triceps'], abs:['abs'], glutes:['glutes'], legs:['quads','hamstrings','calves']};
const GSPLIT = {full:{n:'Full body',days:['full']}, ul:{n:'Upper / Lower',days:['upper','lower']}, ppl:{n:'Push / Pull / Legs',days:['push','pull','legs']}};
const GDAY = {recovered:['Recovered muscles',Object.keys(GMUS)], full:['Full body',Object.keys(GMUS)], upper:['Upper body',['chest','back','shoulders','biceps','triceps','abs']], lower:['Lower body',['quads','hamstrings','glutes','calves','abs']], push:['Push',['chest','shoulders','triceps','abs']], pull:['Pull',['back','biceps','shoulders','abs']], legs:['Legs',['quads','hamstrings','glutes','calves','abs']]};
const GINJ = {shoulder:['Shoulder',['ohp','dips','skull','incl_bb','pike_pu','arnold','bb_bench']], lowback:['Lower back',['deadlift','bb_row','rdl','squat','kb_swing','russian']], knee:['Knee',['lunge','bulgarian','leg_ext','squat','step_up','rope']], wrist:['Wrist',['pushup','diamond','skull','bb_curl','plank','pike_pu']], elbow:['Elbow',['skull','oh_ext','cg_bench','dips','bench_dip']]};
const GVAR = {low:.25, med:.9, high:1.8};

function G_(){ const g=(S.gym ||= {}); if (g.setup && !g.setup.wuMig){ g.setup.wuMig=1; g.setup.warmup=true; g.setup.cool=true; if (g.plan) g.plan.prof=-1; } g.sessions ||= []; g.trash ||= []; g.excl ||= {}; g.pref ||= {}; g.saved ||= []; g.notes ||= {}; g.recOv ||= {}; g.rest ||= {};
  const su=(g.setup ||= {done:false}); for (const [k,v] of Object.entries({goal:'lean', days:3, mins:45, exp:'mid', equip:'full', focus:['shoulders','arms','abs'], unit:'lb', lifts:{}, split:'full', warm:true, warmup:true, cool:true, cardio:false, ss:false, vary:'med', inj:[], bw:''})) if (su[k]===undefined) su[k]=v;
  g.profiles ||= [{id:'main', name:'My gym', have:GPROF.full.slice()}]; for (const p of g.profiles){ if (p.have.includes('bb')&&!p.have.includes('rack')) p.have.push('rack'); }
  if (!g.eqHyd){ g.eqHyd=1; const p0=g.profiles.find(p=>p.id==='main')||g.profiles[0]; if (p0 && !p0.have.includes('hyd')) p0.have.push('hyd'); }   /* b333: the portable hydraulic trainer you bought (untick it in Profiles to remove) */
  g.prof ||= 'main'; g.splitIdx ||= 0; return g; }
function gProf(){ const g=G_(); return g.profiles.find(p=>p.id===g.prof)||g.profiles[0]; }
function gHaveSet(){ const g=G_(), m=g.plan&&g.plan.d===TODAY&&g.plan.mods; if (m&&m.have) return new Set(m.have); const h=new Set(gProf().have); for (const p of g.profiles) for (const k of p.have) if (GPORT.has(k)) h.add(k); return h; }
function gHas(x){ const h=gHaveSet(); return GX[x].eq.every(e=>h.has(e)); }
function gInjured(x){ return (G_().setup.inj||[]).some(k=>GINJ[k]&&GINJ[k][1].includes(x)); }
const gU = () => G_().setup.unit==='kg' ? 'kg' : 'lb';
function gShowW(lb){ if (!lb) return 0; return gU()==='kg' ? Math.round(lb/2.2046/1.25)*1.25 : Math.round(lb*2)/2; }
function gFromU(v){ v=+v||0; return gU()==='kg' ? v*2.2046 : v; }
function gWtxt(x,lb){ return !GX[x].base&&!lb ? 'BW' : `${gShowW(lb)} ${gU()}`; }
const gHrs = (d,t) => (Date.now() - (t || new Date(d+'T18:00:00').getTime()))/36e5;
const gFmt = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const gBodyLb = () => gFromU(G_().setup.bw) || 170;

/* ---------- recovery (0–100% per muscle, up to ~7 days) ---------- */
function gFatigue(){ const g=G_(), F=Object.fromEntries(Object.keys(GMUS).map(m=>[m,0])), last={};
  for (const s of g.sessions){ const h=gHrs(s.d, s.t1); if (h>24*7) continue; const ts=s.t1||new Date(s.d+'T18:00:00').getTime();
    for (const e of s.ex){ const X=GX[e.x]; if(!X||!gLift(e.x)) continue; const n=e.sets.filter(z=>z.ok&&z.t!=='w').length; if(!n) continue; const hard=(e.rir!=null&&e.rir<=1)?1.25:1, decay=Math.exp(-Math.max(0,h)/34)*hard;
      for (const m of X.p){ if ((g.recOv[m]||0)>ts) continue; F[m]+=n*decay; if(!(m in last)||h<last[m]) last[m]=h; }
      for (const m of X.s){ if ((g.recOv[m]||0)>ts) continue; F[m]+=n*.5*decay; } } }
  return Object.fromEntries(Object.keys(GMUS).map(m=>[m,{pct:Math.round(100*Math.max(0,Math.min(1,1-F[m]/7))), h:last[m]}])); }
function gRecCol(p){ return p>=90?'#2fbf71':p>=65?'#f5c542':'#ff6b3d'; }

/* ---------- history, estimated strength, progressive overload ---------- */
function gHist(x){ const out=[]; for (const s of G_().sessions) for (const e of s.ex) if (e.x===x){ const ok=e.sets.filter(z=>z.ok&&z.t!=='w'); if(ok.length) out.push({d:s.d, sid:s.id, sets:ok, rir:e.rir, max:e.max}); } return out.sort((a,b)=>a.d.localeCompare(b.d)); }
const g1rm = (w,r) => w>0 ? w*(1+Math.min(r,15)/30) : 0;
function gBest(x){ let b={e:0,w:0,r:0,d:'',vol:0,bw:0}; for (const h of gHist(x)){ let v=0; for (const z of h.sets){ const e=g1rm(z.w,z.r); v+=z.w*z.r; if (e>b.e || (!b.e && z.r>b.r)) Object.assign(b,{e,w:z.w,r:z.r,d:h.d}); if (z.w>b.bw) b.bw=z.w; } if (v>b.vol) b.vol=v; } return b; }
function gEst(x){ const H=gHist(x).slice(-4); if (!H.length) return 0; let wsum=0, esum=0; H.forEach((h,i)=>{ const top=Math.max(...h.sets.map(z=>g1rm(z.w,z.r))), wt=(i+1)*(i+1); wsum+=wt; esum+=top*wt; }); let e=esum/wsum;
  const last=H[H.length-1]; if (last.rir!=null) e*= last.rir>=3?1.03:last.rir===0?.97:1; if (daysBetween(last.d,TODAY)>14) e*=.9; return e; }
function gCycle(x){ return gHist(x).filter(h=>!h.max).length % 3; }
function gRestFor(x){ const g=G_(); if (g.rest[x]) return g.rest[x]; const G=GGOAL[g.setup.goal]||GGOAL.lean, X=GX[x]; return X.k==='c'?G.rc:X.k==='cardio'?0:X.k==='stretch'?15:G.ri; }
function gStartW(x){ const X=GX[x], su=G_().setup; if (!X.base) return 0; let w=X.base*({new:.6,mid:1,adv:1.3}[su.exp]||1);
  const L=su.lifts||{}, pushC=['chest','shoulders','triceps'].includes(X.p[0]) && X.k==='c', legC=['quads','hamstrings','glutes'].includes(X.p[0]) && X.k==='c';
  if (L.bench && pushC && X.eq.includes('bb')) w=X.base*(gFromU(L.bench)/135);
  if (L.squat && legC && X.eq.includes('bb')) w=X.base*(gFromU(L.squat)/155);
  if (L.db && X.eq.includes('db')) w=X.base*(gFromU(L.db)/(X.k==='c'?45:40))*(X.k==='c'?1:.55);
  const inc=X.inc||5; return Math.max(inc, Math.round(w/inc)*inc); }
function gRound(x,w){ const inc=GX[x].inc||5; return Math.max(inc, Math.round(w/inc)*inc); }
function gSuggest(x, opt={}){ const g=G_(), G=GGOAL[g.setup.goal]||GGOAL.lean, X=GX[x], H=gHist(x), last=H[H.length-1];
  if (X.k==='cardio') return [{w:0,r:10,t:'n'}];
  if (X.k==='stretch') return [{w:0,r:30,t:'n'}];
  const n = X.k==='c' ? G.sets : Math.min(3,G.sets), cyc=gCycle(x), reps = X.k==='c' ? G.cyc[cyc] : G.iso[cyc];
  if (X.k==='t'){ const t=last?Math.max(...last.sets.map(z=>z.r))+5:30; return Array.from({length:Math.min(3,n)},()=>({w:0,r:Math.min(t,120),t:'n'})); }
  if (!X.base){ const r=last?Math.max(...last.sets.map(z=>z.r))+(last.rir!=null&&last.rir>=2?1:0):Math.round(reps*.8); return Array.from({length:n},()=>({w:0,r:Math.max(3,r),t:'n'})); }
  const e=gEst(x); let w = e ? e/(1+(reps+2)/30) : gStartW(x); w=gRound(x,w);
  const sets=Array.from({length:n},()=>({w, r:reps, t:'n'}));
  if (opt.max){ sets[sets.length-1]={w:gRound(x,(e||g1rm(w,reps))*.85), r:5, t:'max'}; }
  if (opt.warm && w>=(X.eq.includes('bb')?75:30)){ sets.unshift({w:gRound(x,w*.5), r:8, t:'w'}, {w:gRound(x,w*.75), r:5, t:'w'}); }
  return sets; }
function gMaxDue(x){ if (GX[x].k!=='c'||!GX[x].base) return false; const H=gHist(x); if (H.length<3) return false; const lm=[...H].reverse().find(h=>h.max); return !lm || daysBetween(lm.d,TODAY)>=21; }

/* ---------- workout generator ---------- */
function gRand(seed){ let a=0; for (const c of seed) a=(a*31+c.charCodeAt(0))|0; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function gDayType(){ const g=G_(); const sp=GSPLIT[g.setup.split]||GSPLIT.full; return sp.days[g.splitIdx % sp.days.length]; }
function gGenerate(seed, mode, muscles, mins){ const g=G_(), su=g.setup, R=gFatigue(), pri={...(GPRI[su.goal]||GPRI.lean)}, rnd=gRand(seed), vary=GVAR[su.vary]||.9;
  for (const f of su.focus||[]) for (const m of GFOCUS[f]||[]) pri[m]=(pri[m]||1)*1.3;
  try { const D=aDungeon(); if (!D.clear) D.ms.forEach((m,i)=>{ if (D.prog[i]<D.need) pri[m]=(pri[m]||1)*1.35; }); } catch(e){}
  const allow = new Set(muscles && muscles.length ? muscles : (GDAY[mode]||GDAY.recovered)[1]);
  const N={15:2,30:4,45:5,60:6,75:7,90:8}[mins||su.mins]||5, score={};
  for (const m in GMUS) score[m]= !allow.has(m) ? 0 : (R[m].pct<60 && mode==='recovered' && !(muscles&&muscles.length)) ? 0 : pri[m]*(Math.max(R[m].pct,25)/100)**1.5*(1+(rnd()-.5)*.2*vary);
  const loaded=[...gHaveSet()].some(e=>['bb','db','cable','machine','kb'].includes(e));
  const pool=Object.keys(GX).filter(x=>gLift(x)||GX[x].k==='t').filter(x=>gHas(x)&&!g.excl[x]&&!gInjured(x)), pick=[], used=new Set();
  const wantAbs = allow.has('abs') && (su.goal==='lean'||(su.focus||[]).includes('abs')) && R.abs.pct>=70 && N>=4;
  const slots = wantAbs ? N-1 : N;
  for (let i=0, guard=0; i<slots && guard<40; guard++){ const m=Object.keys(score).filter(k=>k!=='abs'||!wantAbs).sort((a,b)=>score[b]-score[a])[0]; if (!m || score[m]<.05) break;
    const touched=pick.some(x=>GX[x].p.includes(m)), cand=pool.filter(x=>!used.has(x)&&(GX[x].p[0]===m || (GX[x].p.includes(m)&&GX[x].k==='c')));
    if (!cand.length){ score[m]=0; continue; }
    const rank=x=>{ const X=GX[x], H=gHist(x).length; let v=(X.k==='c'&&!touched?2:0)+(X.k!=='c'&&touched?1:0)+(X.p[0]===m?1:0)+rnd()*vary-(loaded&&!X.base&&X.p[0]!=='abs'&&!['pullup','chinup','dips'].includes(x)?1.6:0);
      for (const s of X.s) v+=(R[s].pct/100)*.3; v+= H ? .6/vary*.5 : 0; v+= (g.pref[x]||0)*1.2; return v; };
    const x=cand.sort((a,b)=>rank(b)-rank(a))[0]; pick.push(x); used.add(x); i++;
    for (const pm of GX[x].p) score[pm]*=.42; for (const sm of GX[x].s) score[sm]*=.8; }
  if (wantAbs){ const a=pool.filter(x=>GX[x].p[0]==='abs'&&!used.has(x)).sort((p,q)=>((g.pref[q]||0)-(g.pref[p]||0))||(rnd()-.5))[0]; if (a) pick.push(a); }
  pick.sort((a,b)=>{ const o=x=>GX[x].p[0]==='abs'?3:GX[x].k==='c'?0:1; return o(a)-o(b); });
  return pick; }
function gBuild(xs, opt={}){ const g=G_(), su=g.setup; let maxUsed=false; const seenM=new Set();
  const ex=xs.map(x=>{ const X=GX[x], first=X.k==='c' && !X.p.some(m=>seenM.has(m)); X.p.forEach(m=>seenM.add(m)); const max=!maxUsed && gMaxDue(x); if (max) maxUsed=true;
    return {x, sets:gSuggest(x,{warm:su.warm&&first&&gLift(x), max}), max:max||undefined}; });
  if (su.ss){ let gid=0; for (let i=0;i<ex.length-1;i++){ const a=GX[ex[i].x], b=GX[ex[i+1].x]; if (a.k==='i'&&b.k==='i'&&!ex[i].grp&&a.p[0]!==b.p[0]&&a.p[0]!=='abs'&&b.p[0]!=='abs'){ ex[i].grp=ex[i+1].grp='s'+(++gid); i++; } } }
  if (su.cardio && !opt.noExtras){ const c=['treadmill','stairs','bike','rope'].find(x=>gHas(x)&&!g.excl[x]); if (c) ex.push({x:c, sets:gSuggest(c)}); }
  const ms=[...new Set(ex.filter(e=>gLift(e.x)||GX[e.x].k==='t').flatMap(e=>GX[e.x].p))];
  if (su.cool && !opt.noExtras){ const st=gPickMoves(x=>!isWarmX(x), ms, su.coolN||4, 'c'); for (const x of st) ex.push({x, sets:[{w:0,r:x==='st_child'?45:30,t:'n'}], blk:'cool'}); }
  if (su.warmup!==false && !opt.noExtras && ex.length){ const wu=gPickMoves(x=>isWarmX(x), ms, su.warmN||4, 'w'); ex.unshift(...wu.map(x=>({x, sets:[{w:0,r:x==='wu_jacks'?60:40,t:'n'}], blk:'warm'}))); }
  return ex; }
const isWarmX = x => x.startsWith('wu_');
// Fitbod-style active recovery: a 15-minute flow that hits whatever is most fatigued
function gMobility(){ const g=G_(), R=gFatigue(), sore=Object.keys(GMUS).sort((a,b)=>R[a].pct-R[b].pct).slice(0,6);
  const wu=gPickMoves(x=>isWarmX(x), sore, 5, 'w'), st=gPickMoves(x=>!isWarmX(x), sore, 7, 'c');
  g.plan={d:TODAY, n:((g.plan&&g.plan.n)||0)+1, prof:g.prof, mode:'mobility', muscles:null, mods:null, name:'Mobility & recovery',
    ex:[...wu.map(x=>({x, sets:[{w:0,r:45,t:'n'}], blk:'warm'})), ...st.map(x=>({x, sets:[{w:0,r:45,t:'n'}], blk:'cool'}))]};
  commit({skipXp:true}); toast('🧘 Mobility day — easy on the sore muscles'); }
// pick n timed moves that cover the worked muscles: one general opener for warm-ups, then best muscle matches, no repeats
function gPickMoves(ok, ms, n, kind){ const g=G_(), pool=Object.keys(GX).filter(x=>GX[x].k==='stretch'&&ok(x)&&gHas(x)&&!g.excl[x]), out=[], cov=new Set();
  if (kind==='w'){ const o=pool.find(x=>x==='wu_jacks'); if (o){ out.push(o); } }
  const score=x=>{ const X=GX[x]; let v=0; for (const m of X.p) if (ms.includes(m)&&!cov.has(m)) v+=3; for (const m of X.s) if (ms.includes(m)&&!cov.has(m)) v+=1; return v+((g.pref[x]||0)*.5); };
  while (out.length<n){ const c=pool.filter(x=>!out.includes(x)).sort((a,b)=>score(b)-score(a))[0]; if (!c || score(c)<=0) break; out.push(c); GX[c].p.forEach(m=>cov.add(m)); }
  return out; }
function gBlkHdr(e, prev){ if (!e) return ''; const b=e.blk||'main', pb=prev?(prev.blk||'main'):null; if (b===pb) return '';
  const L={warm:['🔥 Warm-up','dynamic moves · ~4 min · timed, no weight'], main:['💪 Workout',''], cool:['🧘 Cool-down','stretches · ~3 min · breathe slow']}[b];
  return (pb===null && b==='main') ? '' : `<div class="g-blk g-blk-${b}"><b>${L[0]}</b>${L[1]?`<small>${L[1]}</small>`:''}</div>`; }
function gName(xs){ const c={}; for (const x of xs) if (gLift(x)||GX[x].k==='t') for (const m of GX[x].p) c[m]=(c[m]||0)+1; return Object.entries(c).filter(([m])=>m!=='abs'||Object.keys(c).length<3).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([m])=>GMUS[m]).join(' · ')||'Workout'; }
function gPlan(force){ const g=G_(); const P=g.plan;
  if (force || !P || P.d!==TODAY || P.prof!==g.prof){ const mode=(P&&P.d===TODAY&&P.mode)||(g.setup.split==='full'?'recovered':gDayType()), mus=P&&P.d===TODAY?P.muscles:null, mods=P&&P.d===TODAY?P.mods:null, n=force?((P&&P.n)||0)+1:0;
    g.plan={d:TODAY, n, prof:g.prof, mode, muscles:mus||null, mods:mods||null}; const xs=gGenerate(TODAY+':'+n+':'+g.prof+':'+mode, mode, mus, mods&&mods.mins); g.plan.ex=gBuild(xs); g.plan.name=gName(xs); }
  return g.plan; }
function gRegen(patch){ const g=G_(); gPlan(); Object.assign(g.plan, patch||{}); gPlan(true); commit({skipXp:true}); }
function gymDays(a='0000',b='9999'){ const ds=new Set(((S.gym||{}).sessions||[]).map(s=>s.d).filter(k=>k>=a&&k<=b)); for (const [k,d] of Object.entries(S.days||{})) if (k>=a&&k<=b&&d&&d.habits&&d.habits.gym) ds.add(k); return ds; }
function gWeekCount(wk){ wk=wk||isoWeek(TODAY); const ds=new Set(G_().sessions.filter(s=>isoWeek(s.d)===wk).map(s=>s.d)); for (const [k,d] of Object.entries(S.days||{})) if (d&&d.habits&&d.habits.gym&&isoWeek(k)===wk) ds.add(k); return ds.size; }
function gWeekStreak(){ const g=G_(); let n=0, w=isoWeek(TODAY); if (gWeekCount(w)<g.setup.days) w=weekShift(w,-1); while (gWeekCount(w)>=g.setup.days && n<200){ n++; w=weekShift(w,-1); } return n; }
function gymXP(){ try { const g=S.gym; if(!g) return 0; return (g.sessions||[]).reduce((a,s)=>a+25+(s.prs||[]).length*10,0)+aQuestXP(); } catch(e){ return 0; } }
function gCal(s){ const hrs=Math.max(((s.t1||s.t0)-s.t0)/36e5, s.ex.reduce((a,e)=>a+e.sets.length,0)*1.6/60), kg=gBodyLb()/2.2046; const cardio=s.ex.filter(e=>GX[e.x]?.k==='cardio').reduce((a,e)=>a+e.sets.reduce((b,z)=>b+z.r,0),0)/60; return Math.round(5*kg*Math.max(0,hrs-cardio)+8*kg*cardio); }
function gVol(s){ return s.ex.reduce((a,e)=>a+e.sets.filter(z=>z.ok!==false&&z.t!=='w').reduce((b,z)=>b+z.w*z.r,0),0); }
// mStrength per muscle + overall Strength Score
function gMStrength(asOf){ const bw=gBodyLb(), out={}; for (const m of Object.keys(GMUS)){ let best=0;
    for (const s of G_().sessions){ if (asOf && s.d>asOf) continue; if (daysBetween(s.d, asOf||TODAY)>42) continue; for (const e of s.ex){ const X=GX[e.x]; if (!X||X.p[0]!==m) continue; for (const z of e.sets){ if (z.t==='w') continue; const v = X.base ? g1rm(z.w,z.r)/bw*(X.k==='c'?100:220) : Math.min(z.r,30)*3.3; if (v>best) best=v; } } }
    out[m]=Math.round(best); } return out; }
function gScore(asOf){ const M=gMStrength(asOf), v=Object.values(M).filter(Boolean); return v.length ? Math.round(v.reduce((a,b)=>a+b,0)/Object.keys(GMUS).length*10) : 0; }

/* ---------- views ---------- */
let gTab='workout', gStep=0, gLogOpen=null, gPeriod='month', gResX='bench';
function vGym(){ const g=G_();
  if (!g.setup.done) return gWizard();
  const tabs=[['workout','Workout'],['recovery','Recovery'],['log','Log'],['results','Results'],['plan','Plan']];
  const seg=`<div class="seg sec g-tabs" role="tablist" style="display:flex;width:100%;overflow:hidden">${tabs.map(([k,l])=>`<button role="tab" aria-selected="${gTab===k}" class="${gTab===k?'on':''}" style="flex:1 1 0;min-width:0;padding:0 2px" onclick="gTab='${k}';render()">${l}</button>`).join('')}</div>`;
  return seg + (gTab==='recovery'?gRecoveryView():gTab==='log'?gLogView():gTab==='results'?gResultsView():gTab==='plan'?gSetupView():gWorkoutView()); }
const GXIMG=new Set(["abductor", "arnold", "band_apart", "band_curl", "band_row", "bb_bench", "bb_curl", "bb_row", "bench_dip", "bicycle", "bike", "bridge", "bulgarian", "bw_squat", "c_lat_raise", "cable_crunch", "cable_curl", "cable_fly", "cable_row", "calf_bw", "calf_db", "calf_m", "cg_bench", "chinup", "cs_row", "db_bench", "db_curl", "db_fly", "db_rdl", "db_row", "db_sp", "db_thrust", "dead_bug", "deadlift", "diamond", "dips", "face_pull", "goblet", "hammer", "hip_thrust", "hlr", "incl_bb", "incl_curl", "incl_db", "inv_row", "kb_swing", "kickback", "lat_raise", "leg_curl", "leg_ext", "leg_press", "lunge", "m_chest", "m_sp", "oh_ext", "ohp", "pec_deck", "pike_pu", "plank", "pulldown", "pullup", "pushdown", "pushup", "rdl", "rear_fly", "rope", "russian", "sa_pulldown", "side_plank", "skull", "sl_rdl", "squat", "st_abs", "st_chest", "st_glute", "st_ham", "st_lat", "st_quad", "st_shoulder", "st_tri", "stairs", "step_up", "treadmill", "st_bicep", "st_calf", "st_child", "st_hipflex", "st_neck", "st_pigeon", "wu_armcirc", "wu_bandpa", "wu_bwsquat", "wu_catcow", "wu_glutebr", "wu_inchworm", "wu_jacks", "wu_legswing", "wu_scappu", "wu_tspine", "wu_wgs", "wu_wristcirc"]);
// yoga pose photos live at ex/y_<id>_0.webp (free-exercise-db + hand-drawn)
// b292: how to get into each pose (a → b), what to look for, in three plain steps. Facing right; see yfig.js for the angle rules.
const YB={
  stand:{t:-90,lN:[90,90],lF:[90,90],aN:[90,90]},
  kneel:{t:-90,lN:[90,180],fN:180,aN:[90,90]},
  heels:{t:-90,lN:{ik:[34,12],b:1},fN:180,aN:[95,95]},
  all4:{t:-12,aN:[90,90],lN:[90,180],fN:180},
  back:{t:180,lN:[0,0],fN:-90,aN:[0,0]},
  backknees:{t:180,lN:{ik:[46,0],ft:0},aN:[0,0]},
  belly:{t:0,lN:[180,180],fN:180,aN:[180,180]},
  sit:{t:-90,lN:[0,0],fN:-90,aN:[90,90]},
};
const yx=(base,o)=>Object.assign(JSON.parse(JSON.stringify(YB[base])),o||{});
const YPOSE={
 child:{hot:['torso','armN'],steps:['Kneel, big toes touching, knees wide.','Sit your hips back onto your heels.','Walk your hands forward and rest your forehead down.'],
  a:{t:-90,lN:[15,180],fN:180,aN:[95,95]}, b:{t:20,h:-40,lN:[15,180],fN:180,aN:[6,2]}},
 catcow:{hot:['torso'],steps:['Hands under shoulders, knees under hips.','Breathe in: belly drops, chest and eyes lift (cow).','Breathe out: round your back up, chin to chest (cat).'],
  a:yx('all4',{h:-40,bend:9}), b:yx('all4',{h:55,bend:-12})},
 thread:{hot:['armF','torso'],steps:['Start on hands and knees.','Slide one arm under your chest, palm up, toward the other side.','Lower that shoulder and cheek to the floor. Other hand stays planted.'],
  a:yx('all4'), b:{t:25,h:0,lN:[90,180],fN:180,aN:{ik:[4,16.6]},aF:{ik:[-40,16]}}},
 dog:{hot:['legN','shinN','torso'],steps:['Start on hands and knees, tuck your toes.','Lift your hips up and back into an upside-down V.','Press the floor away, heels reach down, head hangs.'],
  a:yx('all4',{fN:-30}), b:{t:52,h:0,aN:[52,52],lN:{ik:[-36,62]},fN:0}},
 lowlunge:{hot:['legF'],steps:['Step one foot forward between your hands, back knee down.','Front knee stacked over the ankle, back foot flat.','Ease your hips forward and lift your chest. Arms up if it feels good.'],
  a:{t:-82,lN:{ik:[36,35.5],b:1},lF:[100,180],fF:180,aN:{ik:[34,26]}}, b:{t:-92,lN:{ik:[44,33],b:1},lF:[118,180],fF:180,aN:[-95,-95]}},
 halfsplit:{hot:['legN','shinN'],steps:['From the low lunge, shift your hips back over the back knee.','Straighten the front leg, toes pointing up.','Fold your chest toward the front leg with a long back.'],
  a:{t:-82,lN:{ik:[36,35.5],b:1},lF:[100,180],fF:180,aN:{ik:[34,26]}}, b:{t:-22,h:10,lN:[31,31],fN:-60,lF:[95,180],fF:180,aN:{ik:[22,40]}}},
 pigeon:{hot:['legN'],steps:['From hands and knees, bring one knee forward behind that wrist.','Slide the other leg straight back, top of the foot down.','Square your hips, then walk your hands forward and fold down.'],
  a:{t:-60,lN:[30,180],fN:180,lF:[165,180],fF:180,aN:{ik:[20,40]}}, b:{t:14,h:-30,lN:[22,180],fN:180,lF:[172,180],fF:180,aN:[8,3]}},
 fold:{hot:['legN','shinN','torso'],steps:['Sit with legs long, feet flexed.','Sit tall, then hinge forward from the hips.','Reach for shins or feet and let your back round at the end.'],
  a:yx('sit',{aN:[60,30]}), b:{t:-12,h:30,lN:[0,0],fN:-90,aN:[10,8],bend:-8}},
 butterfly:{view:'front',hot:['legN','legF'],steps:['Sit, bring the soles of your feet together.','Let your knees fall out to the sides.','Hold your feet and fold forward gently.'],
  a:{t:-90,lN:[-5,150],lF:[185,30],fN:90,fF:90,aN:{ik:[8,50]},aF:{ik:[-8,50]}}, b:{t:-90,h:35,lN:[12,165],lF:[168,15],fN:90,fF:90,aN:{ik:[6,48]},aF:{ik:[-6,48]}}},
 sphinx:{hot:['torso'],steps:['Lie on your belly.','Set elbows under shoulders, forearms flat.','Lift your chest, shoulders away from your ears. Hips stay down.'],
  a:yx('belly',{aN:[180,180]}), b:{t:-20,h:-10,lN:[180,180],fN:180,aN:[90,0]}},
 chestopen:{view:'top',hot:['armN'],steps:['Lie on your belly, one arm straight out to the side at shoulder height.','Push the floor with the other hand and roll onto the outstretched arm’s shoulder.','Bend the top knee and step that foot behind you for balance.'],
  a:{t:-90,lN:[90,90],lF:[90,90],aN:[0,0],aF:[180,180]}, b:{t:-90,h:-25,lN:[90,90],lF:[150,60],aN:[0,0],aF:[120,30]}},
 twist:{view:'top',hot:['torso','legN'],steps:['Lie on your back, arms out wide.','Hug one knee in, then let it drop across your body to the floor.','Turn your head the other way. Both shoulders stay down.'],
  a:{t:-90,lN:[90,90],lF:[90,90],aN:[0,0],aF:[180,180]}, b:{t:-90,h:20,lN:[160,95],lF:[90,90],aN:[0,0],aF:[180,180]}},
 babyhappy:{hot:['legN','legF'],steps:['Lie on your back and hug your knees in.','Grab the outside of your feet, soles to the ceiling.','Pull the knees toward your armpits and rock side to side.'],
  a:yx('back',{lN:[-45,45],fN:-45,aN:[-20,10]}), b:{t:180,lN:[-115,-90],fN:0,aN:{ik:[44,-46],b:1}}},
 figure4:{hot:['legN'],steps:['Lie on your back, knees bent, feet flat.','Cross one ankle over the other knee.','Hold behind the bottom thigh and pull it toward your chest.'],
  a:yx('backknees'), b:{t:180,lF:[-100,0],fF:-90,lN:{ik:[-6,-38],b:-1},fN:-90,aN:{ik:[43,-18],b:1}}},
 legsup:{hot:['legN','shinN'],props:['wall'],steps:['Sit sideways next to a wall.','Swing your legs up the wall as you lie back.','Arms out, palms up, eyes closed.'],
  a:{t:180,lN:{ik:[46,0],ft:0},aN:[160,170]}, b:{t:180,lN:[-90,-90],fN:0,aN:[200,190]}},
 savasana:{steps:['Lie flat on your back.','Feet fall open, arms slightly away, palms up.','Breathe in for 4, out for 6. Nothing to do.'],
  a:yx('back',{aN:[10,10]}), b:yx('back',{aN:[15,15]})},
 puppy:{hot:['armN','torso'],steps:['Start on hands and knees.','Walk your hands forward; hips stay right over the knees.','Melt your chest toward the floor, forehead down.'],
  a:yx('all4'), b:{t:30,h:-20,lN:[90,180],fN:180,aN:[5,0],bend:6}},
 eagle:{hot:['armN','armF'],steps:['Sit or stand tall.','Cross one elbow under the other and wrap the forearms, palms together if you can.','Lift the elbows to shoulder height and push them forward. Breathe into your upper back.'],
  a:{t:-90,lN:[90,90],lF:[90,90],aN:[90,90]}, b:{t:-90,h:10,lN:[90,90],lF:[90,90],aN:[5,-95],aF:[10,-90]}},
 cowface:{hot:['armN','armF'],steps:['Sit or stand tall.','Reach one arm up, then bend it so the hand drops behind your neck.','Bring the other hand up your back from below. Grab a shirt if they don’t meet.'],
  a:{t:-90,lN:[90,90],lF:[90,90],aN:[-90,-90],aF:[90,90]}, b:{t:-90,lN:[90,90],lF:[90,90],aN:[-100,95],aF:[100,-80]}},
 neckside:{view:'front',hot:['neck'],steps:['Sit tall, shoulders relaxed.','Tip one ear toward that shoulder; rest the same hand on your head.','Let the other shoulder drop. No pulling — just the weight of your hand.'],
  a:{t:-90,lN:[80,95],lF:[100,85],aN:[80,95],aF:[100,85]}, b:{t:-90,h:-35,lN:[80,95],lF:[100,85],aN:[80,95],aF:[-130,-20]}},
 doorway:{hot:['armN'],props:['wall'],steps:['Stand next to a wall or doorframe.','Put your forearm on it, elbow at shoulder height.','Step through and turn your chest away until it opens.'],
  a:{t:-90,lN:[90,90],lF:[90,90],aN:[0,-90],aF:[90,90]}, b:{t:-88,lN:[80,95],lF:[105,85],aN:[0,-90],aF:[95,90]}},
 gate:{view:'front',hot:['torso'],steps:['Kneel tall.','Stretch one leg straight out to the side, foot flat.','Reach the opposite arm up and over toward that leg.'],
  a:{t:-90,lN:[31,31],fN:0,lF:[90,'x'],aN:[60,60],aF:[120,120]}, b:{t:-62,h:20,lN:[31,31],fN:0,lF:[90,'x'],aN:[45,60],aF:[-40,-10],bend:-10}},
 lizard:{hot:['legF','legN'],steps:['From a low lunge, step the front foot to the outside of your hand.','Lower the back knee down.','Sink your hips; drop to your forearms if you can.'],
  a:{t:-82,lN:{ik:[36,35.5],b:1},lF:[100,180],fF:180,aN:{ik:[34,26]}}, b:{t:14,h:-10,lN:{ik:[44,35.5],b:1},lF:[100,180],fF:180,aN:[90,0]}},
 frog:{hot:['legN','legF'],steps:['Start on hands and knees.','Slide the knees wide, ankles in line with the knees, feet flexed.','Lower to your forearms and ease your hips back slowly.'],
  a:yx('all4'), b:{t:6,lN:[90,180],fN:180,aN:[100,0]}},
 squat:{view:'front',hot:['legN','legF'],steps:['Feet wider than your hips, toes turned out.','Sink as low as you can, heels down.','Palms together, elbows press the knees open, chest tall.'],
  a:{t:-90,lN:[60,110],lF:[120,70],aN:[100,80],aF:[80,100]}, b:{t:-90,lN:[-15,80],lF:[195,100],fN:20,fF:160,aN:[60,-60],aF:[120,-120]}},
 quadside:{hot:['legN'],steps:['Lie on your side, head on your arm.','Bend the top knee and hold that ankle.','Keep the knees together and push the hip forward.'],
  a:{t:180,lN:[0,0],fN:-90,lF:[10,0],aN:[200,220]}, b:{t:180,lN:[10,180],fN:180,lF:[10,0],aN:{ik:[40,8],b:1}}},
 pyramid:{hot:['legN','shinN'],steps:['Step one foot back about a leg’s length, back toes angled out.','Both legs straight, hips facing forward.','Fold over the front leg with a long back, hands on shins or blocks.'],
  a:{t:-90,lN:[75,90],lF:[110,105],fN:0,aN:[90,90]}, b:{t:-15,h:15,lN:[75,90],lF:[110,105],fN:0,aN:{ik:[10,60]}}},
 widefold:{hot:['legN','legF'],steps:['Stand with feet wide, toes forward.','Hands on hips, hinge forward with a flat back.','Let your hands reach the floor or a block. Head hangs.'],
  a:{t:-90,lN:[75,75],lF:[105,105],fN:0,fF:0,aN:[90,90]}, b:{t:95,h:0,lN:[75,75],lF:[105,105],fN:0,fF:0,aN:[90,90]}},
 cobra:{hot:['torso'],steps:['Lie on your belly, hands under your shoulders.','Press up gently, elbows bent and close to your ribs.','Hips stay down, shoulders away from ears, look forward.'],
  a:yx('belly',{aN:{ik:[0,10]}}), b:{t:-30,h:-10,lN:[180,180],fN:180,aN:{ik:[6,26]},bend:6}},
 bridge:{hot:['legN','torso'],steps:['Lie on your back, knees bent, feet flat, arms by your sides.','Press through your feet and lift your hips.','Squeeze your glutes and open the front of your hips.'],
  a:yx('backknees'), b:{t:160,lN:{ik:[40,16],ft:0},aN:[25,0]}},
 banana:{view:'top',hot:['torso'],steps:['Lie on your back, arms overhead.','Walk your feet over to one side, then your hands to the same side.','Your body makes a banana curve. Breathe into the long side.'],
  a:{t:-90,lN:[90,90],lF:[90,90],aN:[-80,-80],aF:[-100,-100]}, b:{t:-110,bend:12,lN:[70,60],lF:[80,70],aN:[-60,-50],aF:[-80,-70]}},
 reclinedhs:{hot:['legN','shinN'],props:['strap'],steps:['Lie on your back, both knees bent.','Loop a towel or strap around one foot.','Straighten that leg up toward the ceiling. Other leg can stay bent or go long.'],
  a:yx('backknees'), b:{t:180,lN:[-80,-80],fN:0,lF:[0,0],fF:-90,aN:{ik:[40,-36],b:1}}},
 saddle:{hot:['legN'],steps:['Sit with one leg straight and the other bent back beside your hip.','Lean back onto your hands.','Lower to your elbows only if the knee feels fine.'],
  a:{t:-90,lN:[0,180],fN:180,lF:[0,0],fF:-90,aN:{ik:[-10,46]}}, b:{t:-145,lN:[5,180],fN:180,lF:[0,0],fF:-90,aN:{ik:[-12,28]}}},
 calfwall:{hot:['shinF'],props:['wall'],steps:['Face a wall, hands on it.','Step one foot back, heel down, back knee straight.','Bend the front knee and lean in until the back calf stretches.'],
  a:{t:-90,lN:[90,90],lF:[100,100],fF:0,aN:[0,0]}, b:{t:-70,lN:[60,100],lF:[118,118],fF:0,aN:[-10,-10]}},
 recbutterfly:{view:'top',hot:['legN','legF'],steps:['Lie on your back.','Bring the soles of your feet together, knees falling open.','Arms out wide. Let gravity do the work.'],
  a:{t:-90,lN:[90,90],lF:[90,90],aN:[60,90],aF:[120,90]}, b:{t:-90,lN:[30,150],lF:[150,30],fN:90,fF:90,aN:[0,10],aF:[180,170]}},
 sidebend:{view:'front',hot:['torso'],steps:['Stand tall, feet hip-width.','Reach both arms up and hold one wrist.','Lean toward the hand that’s holding. Hips stay still, ribs lift.'],
  a:{t:-90,lN:[85,90],lF:[95,90],aN:[-80,-90],aF:[-100,-90]}, b:{t:-72,h:15,bend:-10,lN:[85,90],lF:[95,90],aN:[-40,-20],aF:[-60,-30]}},
 wrist:{hot:['foreN'],steps:['Stand tall, one arm straight out in front, palm up.','Gently pull those fingers back with the other hand.','Then flip the palm down and do the same. Half the time each.'],
  a:{t:-90,lN:[90,90],lF:[90,90],aN:[0,0],aF:[90,90]}, b:{t:-90,lN:[90,90],lF:[90,90],aN:[0,0],aF:[30,-20]}},
 // new
 seatedtwist:{hot:['torso'],steps:['Sit tall with legs long.','Bend one knee and plant that foot on the floor.','Hug the knee with the opposite arm, other hand behind you, and twist toward the bent leg.'],
  a:yx('sit'), b:{t:-92,h:-30,lN:{ik:[40,0],ft:0},lF:[0,0],fF:-90,aN:{ik:[34,4]},aF:{ik:[-24,44]}}},
 kneehug:{hot:['torso','legN'],steps:['Lie on your back.','Hug both knees into your chest.','Rock gently side to side, letting your low back relax.'],
  a:yx('backknees'), b:{t:180,lN:[-120,0],fN:-90,aN:{ik:[34,-10],b:1}}},
 skandasana:{view:'front',hot:['legF'],steps:['Stand with feet wide, toes slightly out.','Bend one knee and shift your weight over it.','Keep the other leg straight, toes pointing up. Hands to the floor or together.'],
  a:{t:-90,lN:[60,60],lF:[120,120],aN:[80,90],aF:[100,90]}, b:{t:-80,lN:[-20,95],lF:[160,175],fF:-90,aN:[80,60],aF:[100,80]}},
 headtoknee:{hot:['legN','shinN','torso'],steps:['Sit with one leg long, the other foot against that inner thigh.','Turn your chest toward the long leg.','Hinge forward over it and reach for your shin or foot.'],
  a:{t:-90,lN:[0,0],fN:-90,lF:[20,170],aN:[70,60]}, b:{t:-15,h:25,bend:-8,lN:[0,0],fN:-90,lF:[20,170],aN:[8,6]}},
 crescent:{hot:['legF'],steps:['Stand tall, then take a big step back with one foot.','Bend the front knee over the ankle; back leg straight, back heel lifted.','Sink your hips and reach both arms up.'],
  a:yx('stand'), b:{t:-90,lN:{ik:[34,52],b:1},lF:[120,120],fF:-30,aN:[-95,-95]}},
 seatedside:{view:'front',hot:['torso'],steps:['Sit cross-legged.','Put one hand on the floor beside you.','Reach the other arm up and over to that side.'],
  a:{t:-90,lN:[-10,150],lF:[190,30],fN:180,fF:0,aN:[80,90],aF:[100,90]}, b:{t:-110,h:-10,bend:10,lN:[-10,150],lF:[190,30],fN:180,fF:0,aN:[-50,-30],aF:[110,95]}},
 twistlunge:{hot:['legF','torso'],steps:['Come into a low lunge, back knee down.','Put the opposite hand on the floor inside your front foot.','Open the other arm to the ceiling and turn your chest toward it.'],
  a:{t:-80,lN:{ik:[36,34],b:1},lF:{ik:[-6,34],b:1},fF:180,aN:{ik:[30,30]}}, b:{t:-40,h:-30,lN:{ik:[40,34],b:1},lF:{ik:[-14,32],b:1},fF:180,aN:[-90,-90],aF:{ik:[22,44]}}},
 standquad:{hot:['legN'],steps:['Stand tall; hold a wall or chair if you need balance.','Bend one knee and hold that ankle behind you.','Knees side by side, tuck your hips under until the front of the thigh stretches.'],
  a:yx('stand'), b:{t:-90,lN:[100,-100],fN:-100,lF:[90,90],aN:{ik:[-12,46]},aF:[60,80]}},
};

const YIMG=new Set();
function yImg(){ return ''; }
// ▶ a real person doing the pose: clips found by a cloud job (Claude searches, YouTube confirms each one exists); a YouTube search until then
let YVID=null, yvidAt=0;
async function yvidLoad(){ if (YVID||!dbHandle||!dbHandle.doc||Date.now()-yvidAt<6e5) return; yvidAt=Date.now(); try { const sn=await dbHandle.doc('yoga/videos').get(); if (sn&&sn.exists){ YVID=sn.data()||{}; if (typeof YG!=='undefined'&&YG) yogaRender(); } } catch(e){} }
// b294: the demo clip plays muted on a loop — in the timer ring during a session, wide on a pose's card
/* b311: YouTube refuses embeds that don't send a web address (error 153). The iPhone app runs from capacitor://, which sends none,
   so on the phone we show the video's still and open YouTube itself; the web copy keeps the live embed. */
const ytEmbedOK = () => !(window.claude && window.claude.native) && !/^capacitor:|^ionic:|^file:/.test(location.protocol);
/* b322: the claude.ai web copy runs in a viewer that blocks every embedded page from another site (frame-src 'self'),
   so a YouTube player there is just a black box — on the web copy the pose keeps its drawing and the demo opens in YouTube */
const ytCanFrame = () => !(window.claude && !window.claude.native);
const ytThumb = v => `https://i.ytimg.com/vi/${encodeURIComponent(v)}/hqdefault.jpg`;
/* b312: on the phone, play through our own https page (docs/yt.html on GitHub Pages) — YouTube accepts that address */
const YT_HOST = 'https://ewheridot-ux.github.io/tega-app/yt.html';
function ytSrc(v, o={}){ if (ytEmbedOK()){ const p=new URLSearchParams({playsinline:'1',rel:'0',modestbranding:'1',iv_load_policy:'3'}); if(o.start) p.set('start',String(+o.start||0)); if(o.loop){ p.set('loop','1'); p.set('playlist',v); } if(o.autoplay) p.set('autoplay','1'); if(o.mute) p.set('mute','1'); if(o.controls===0) p.set('controls','0'); return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}?${p}`; }
  const p=new URLSearchParams({v}); if(o.start) p.set('start',String(+o.start||0)); if(o.loop) p.set('loop','1'); if(o.autoplay) p.set('autoplay','1'); if(o.mute) p.set('mute','1'); if(o.controls===0) p.set('controls','0'); return `${YT_HOST}?${p}`; }
function ytOpen(v,start){ const u=`https://www.youtube.com/watch?v=${encodeURIComponent(v)}${start?'&t='+(+start||0)+'s':''}`; const a=document.createElement('a'); a.href=u; a.target='_blank'; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove(); }
function yLoop(id,wide){ yvidLoad(); const v=YVID&&YVID[id]; if (!v||!v.v||!ytCanFrame()) return '';
  const src=ytSrc(v.v,{autoplay:1,mute:1,loop:1,controls:0,start:v.start});
  return `<span class="${wide?'yv-loop':'yg-vid'} ${v.short?'sh':''}" role="button" tabindex="0" aria-label="See the whole pose" onclick="event.stopPropagation();yExpand('${id}')"><iframe src="${src}" title="${esc(YP[id].n)} demo" allow="autoplay; encrypted-media" tabindex="-1"></iframe><i class="yv-zoom" aria-hidden="true">⤢</i></span>`; }
/* b316: the circle crops the demo — tap (or press and hold) it to see the whole pose, uncropped and still looping; tap anywhere to close */
/* b321: on the phone the clip plays inside our yt.html page, which swallows taps — it posts 'tap' back so the circle still opens the big view and the big view still closes */
try { window.addEventListener('message', e=>{ if (!e.data||e.data.tegaYt!=='tap'||!/^https:\/\/ewheridot-ux\.github\.io$/.test(e.origin)) return;
  const f=[...document.querySelectorAll('iframe')].find(x=>x.contentWindow===e.source); if (!f) return;
  const yx=f.closest('#yx'); if (yx) return yx.remove(); const sp=f.closest('.yg-vid,.yv-loop'); if (sp) sp.click(); }); } catch(e){}
function yExpand(id){ const v=YVID&&YVID[id]; if (!v||!v.v) return; document.getElementById('yx')?.remove();
  const m=document.createElement('div'); m.id='yx'; m.className='yx'+(v.short?' sh':''); m.setAttribute('role','dialog'); m.setAttribute('aria-label',YP[id].n+' — whole pose');
  m.innerHTML=`<div class="yx-f"><iframe src="${ytSrc(v.v,{autoplay:1,mute:1,loop:1,controls:0,start:v.start})}" title="${esc(YP[id].n)} demo" allow="autoplay; encrypted-media"></iframe></div><div class="yx-cap">${esc(YP[id].n)} · tap to close</div>`;
  m.onclick=()=>m.remove(); document.body.appendChild(m); }
function yVidBtn(id,cls){ yvidLoad(); const v=YVID&&YVID[id]; return v&&v.v?`<button class="${cls||'btn ghost sm'}" onclick="yVidPlay('${id}')">▶ Watch a real demo</button>`:`<a class="${cls||'btn ghost sm'}" href="https://www.youtube.com/results?search_query=${encodeURIComponent(YP[id].n+' stretch how to')}" target="_blank" rel="noopener">▶ Watch a real demo</a>`; }
function yVidPlay(id){ const v=YVID&&YVID[id]; if (!v) return; if (!ytCanFrame()) return ytOpen(v.v,v.start); const sh=!!v.short;
  gSheet(`<span class="tag">${esc(v.ch||'YouTube')}</span><h2 class="g-sh-t">${esc(YP[id].n)}</h2><div class="yv-wrap ${sh?'sh':''}"><iframe src="${ytSrc(v.v,{start:v.start,autoplay:1,mute:1})}" title="${esc(YP[id].n)} demo" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
    <div class="row" style="gap:6px;margin-top:10px"><a class="btn ghost sm" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.v)}" target="_blank" rel="noopener">Open in YouTube</a><button class="btn ghost sm" onclick="yPoseSheet('${id}')">‹ Steps</button></div>`); }
const ySteps=(id,cls)=>YPOSE[id]?`<ol class="${cls||'y-steps'}">${YPOSE[id].steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:'';

function gImg(x,f){ return 'ex/'+x+'_'+(f||0)+'.webp'; }
function gThumb(x){ const X=GX[x], m=X.p[0], ic=X.k==='cardio'?'🫀':isWarmX(x)?'🔥':X.k==='stretch'?'🧘':GEQI[X.eq.find(e=>e!=='bench'&&e!=='rack')||X.eq[0]]||'💪'; return `<span class="g-th${GXIMG.has(x)?' g-ph':''}" style="--c:${GMC[m]||'#8d8d8d'}">${ic}${GXIMG.has(x)?`<img src="${gImg(x)}" alt="" loading="lazy" decoding="async" onerror="this.remove()"><i class="g-play">▶</i>`:''}</span>`; }
function gSetsTxt(e){ const X=GX[e.x], w=e.sets.filter(z=>z.t!=='w'), z=w[0]||e.sets[0]; if (X.k==='cardio') return `${z.r} min`; if (X.k==='stretch'||X.k==='t') return `${w.length} × ${z.r}s${X.side?' each side':''}`;
  const same=w.every(q=>q.r===z.r&&q.w===z.w); return `${w.length} × ${z.r}${same?'':'…'} reps · ${gWtxt(e.x,z.w)}${X.side?' · per side':''}`; }

function gWorkoutView(){ const g=G_(), P=gPlan(), R=gFatigue(), su=g.setup, wc=gWeekCount(), mus=[...new Set(P.ex.filter(e=>gLift(e.x)).flatMap(e=>GX[e.x].p))];
  const sets=P.ex.reduce((a,e)=>a+e.sets.length,0), est=Math.round(P.ex.reduce((a,e)=>a+e.sets.reduce((b,z)=>b+(GX[e.x].k==='cardio'?z.r*60:(gRestFor(e.x)+40)),0),0)/60)+4, mins=(P.mods&&P.mods.mins)||su.mins;
  const stale=g.live&&(Date.now()-g.live.t0)>3*3600e3, live=g.live ? (stale?`<div class="g-resume sec stale"><span>💪 Unfinished workout · ${new Date(g.live.t0).toLocaleDateString('en-US',{weekday:'short'})}</span><span class="row" style="gap:6px"><button class="btn sm" onclick="gLiveOpen();setTimeout(gFinishAsk,50)">Finish</button><button class="btn ghost sm" onclick="gDiscardAsk()">Discard</button></span></div>`:`<button class="g-resume sec" onclick="gLiveOpen()"><span>💪 Workout in progress · ${gFmt((Date.now()-g.live.t0)/1000)}</span><b>Resume ›</b></button>`) : '';
  const dayLab=(GDAY[P.mode]||GDAY.recovered)[0], streak=gWeekStreak();
  let prevGrp=null; const rows=P.ex.map((e,i)=>{ const X=GX[e.x], gs=e.grp&&e.grp!==prevGrp; const ge=e.grp&&P.ex[i+1]?.grp!==e.grp; prevGrp=e.grp;
    return `${gs?`<div class="g-ss-l">Superset</div>`:''}<div class="g-ex fb-ex ${e.grp?'in-ss':''} ${ge?'ss-end':''}">
      <button class="g-ex-main" onclick="gExInfo('${e.x}')">${gThumb(e.x)}<span class="g-ex-t"><b>${esc(X.n)}${e.max?' <em class="g-max">MAX EFFORT</em>':''}</b><small>${gSetsTxt(e)}${e.sets.some(z=>z.t==='w')?' · warm-up':''}</small><span class="fb-mtags">${X.p.map(m=>`<i style="--c:${GMC[m]||'#888'}">${GMUS[m]}</i>`).join('')}</span></span></button>
      <button class="g-ic" onclick="gExMenu('plan',${i})" aria-label="More">⋯</button></div>`; }).map((h,i)=>gBlkHdr(P.ex[i],P.ex[i-1])+h).join('');
  const gate=P.ex.some(e=>e.max); let st=null; try { st=aStats(); aRankCheck(st); } catch(e){}
  let q=null, Bw=null; try { q=aQuest(); Bw=aBoss(); } catch(e){}
  return `${live}<div class="fb">
    <div class="fb-top"><button class="fb-gym" onclick="gProfSheet()">${gProf().id==='main'?'🏢':'🧳'} ${esc(gProf().name)} <i>▾</i></button>
      <span class="fb-sp"></span>${st?`<button class="fb-rank" style="--rc:${ARCOL[st.rank]}" onclick="aSysSheet()" aria-label="Rank, daily quest and boss"><b>${st.rank}</b><small>${q?`${q.n}/${q.L.length}`:''}</small></button>`:''}<button class="fb-ic" onclick="gTopMenu()" aria-label="Workout options">⋯</button></div>
    <div class="fb-kick"><span class="a-tagq">${gate?'BOSS GATE':'QUEST'}</span>${dayLab}</div>
    <h1 class="fb-title">${esc(P.name)}</h1>
    <div class="fb-meta">${P.ex.length} exercises · ${sets} sets · ~${est} min</div>
    <div class="fb-pills"><button onclick="gModsSheet()">⏱ ${mins} min</button><button onclick="gModsSheet()">${GEQI.db} Equipment</button><button onclick="gMuscleSheet()">🎯 Target muscles</button><button onclick="gSwapMenu()">⇄ Swap</button></div>
    <div class="fb-sec"><span>Exercises</span><button onclick="gAddSheet('plan')" aria-label="Add exercise">＋</button></div>
    <div class="fb-list">${rows}</div>
    ${P.mode==='mobility'?`<button class="btn ghost sm" style="width:100%;max-width:100%;justify-content:center;margin-top:8px;white-space:normal" onclick="G_().plan=null;commit({skipXp:true})">💪 Back to a normal workout</button>`:`<button class="btn ghost sm" style="width:100%;max-width:100%;justify-content:center;margin-top:8px;white-space:normal;text-align:center" onclick="gMobility()">🧘 Mobility day instead · 15 min</button>`}
    <div class="fb-week">${Array.from({length:su.days},(_,i)=>`<i class="${i<wc?'on':''}"></i>`).join('')}<span>${wc}/${su.days} this week${streak?` · 🔥 ${streak}-week streak`:''}</span></div>
    ${aSysCard()}
    ${dungeonCard()}${yogaCard()}
    <div class="fb-sec"><span>Muscle recovery</span><button onclick="gTab='recovery';render()">See all ›</button></div>
    <button class="fb-body" onclick="gTab='recovery';render()" aria-label="Muscle recovery map">${gBodyMap(R,mus)}</button>
    <div class="fb-cta"><button class="btn g-start a-hold ${gate?'a-gate':''}" ${g.live?'onclick="gStart()"':'onpointerdown="aHoldStart(event,this)" onpointerup="aHoldEnd(this)" onpointerleave="aHoldEnd(this)" onpointercancel="aHoldEnd(this)" oncontextmenu="return false"'}><span>${g.live?'Resume workout':gate?'Hold to enter the gate':'Hold to accept quest'}</span></button></div>
  </div>`; }
function gTopMenu(){ gSheet(`<span class="tag">Workout</span><h2 class="g-sh-t">Options</h2><div class="stack" style="gap:8px">
  <button class="pp-row" onclick="gSheetClose();gRegen()"><b>↻ New workout</b><small>Generate a fresh one for today</small></button>
  <button class="pp-row" onclick="gSheetClose();gSwapMenu()"><b>⇄ Swap workout</b><small>Split day, muscles, saved workouts</small></button>
  <button class="pp-row" onclick="gSheetClose();gSaveAs('plan')"><b>☆ Save workout</b><small>Keep it to reuse later</small></button>
  <button class="pp-row" onclick="gSheetClose();gAddSheet('plan')"><b>＋ Add exercise</b><small>Search the library</small></button></div>`); }
function aSysSheet(){ gSheet(aSysCard()); }

/* swap menu: split day, pick muscles, saved workouts, from scratch */
function gSwapMenu(){ const g=G_(), sp=GSPLIT[g.setup.split]||GSPLIT.full, P=gPlan();
  gSheet(`<span class="tag">Swap today's workout</span><h2 class="g-sh-t">What do you want to train?</h2>
    ${sp.days.length>1?`<div class="g-sh-sec">Your split · ${sp.n}</div><div class="g-opts">${sp.days.map((d,i)=>`<button class="${P.mode===d?'on':''}" onclick="G_().splitIdx=${i};gSheetClose();gRegen({mode:'${d}',muscles:null})">${GDAY[d][0]}</button>`).join('')}</div>`:''}
    <div class="g-sh-sec">Pick muscles</div><div class="g-opts">${['recovered','push','pull','upper','lower','full'].map(d=>`<button class="${P.mode===d&&!P.muscles?'on':''}" onclick="gSheetClose();gRegen({mode:'${d}',muscles:null})">${GDAY[d][0]}</button>`).join('')}<button onclick="gMuscleSheet()">Choose…</button></div>
    <div class="g-sh-sec">Saved workouts</div>${g.saved.length?`<div class="stack" style="gap:6px">${g.saved.map(w=>`<div class="row" style="gap:6px;flex-wrap:nowrap"><button class="pp-row" style="flex:1" onclick="gLoadSaved('${w.id}')"><b>${esc(w.name)}</b><small>${w.ex.map(x=>GX[x]?.n).filter(Boolean).join(', ')}</small></button><button class="x" onclick="gDelSaved('${w.id}')" aria-label="Remove">✕</button></div>`).join('')}</div>`:'<div class="help">Tap ☆ Save on any workout to keep it here.</div>'}
    <div class="g-sh-sec">Build your own</div><button class="btn ghost sm" onclick="gScratch()">Start from scratch</button>`); }
function gMuscleSheet(){ const P=gPlan(), sel=new Set(P.muscles||[...new Set(P.ex.filter(e=>gLift(e.x)).flatMap(e=>GX[e.x].p))]), R=gFatigue();
  window._gSel=sel; const draw=()=>gSheet(`<span class="tag">Target muscles</span><h2 class="g-sh-t">Pick what to train</h2><div class="g-wz-grid">${Object.keys(GMUS).map(m=>`<button class="g-wz-o ${window._gSel.has(m)?'on':''}" onclick="window._gSel.has('${m}')?window._gSel.delete('${m}'):window._gSel.add('${m}');gMuscleSheet._d()"><b>${GMUS[m]}</b><small style="color:${gRecCol(R[m].pct)}">${R[m].pct}% recovered</small></button>`).join('')}</div>
    <button class="btn" style="width:100%;justify-content:center;margin-top:8px" onclick="gSheetClose();gRegen({mode:'custom',muscles:[...window._gSel]})">Build workout</button>`);
  gMuscleSheet._d=draw; draw(); }
function gModsSheet(){ const g=G_(), P=gPlan(), m=P.mods||{}, mins=m.mins||g.setup.mins, have=new Set(m.have||gProf().have);
  gSheet(`<span class="tag">Today only</span><h2 class="g-sh-t">Training session mods</h2><div class="help keep">Changes here don't touch your plan.</div>
    <div class="g-sh-sec">Duration</div><div class="g-opts">${[15,30,45,60,75,90].map(n=>`<button class="${mins===n?'on':''}" onclick="gMod('mins',${n})">${n<60?n+' min':n===60?'1 hr':n===75?'1 hr 15':'1 hr 30'}</button>`).join('')}</div>
    <div class="g-sh-sec">Equipment</div><div class="g-eq">${Object.entries(GEQ).map(([k,l])=>`<button class="${have.has(k)?'on':''}" onclick="gModEq('${k}')">${l}</button>`).join('')}</div>
    ${P.mods?`<button class="btn ghost sm" style="margin-top:10px" onclick="gSheetClose();gRegen({mods:null})">Reset to my plan</button>`:''}`); }
function gMod(k,v){ const P=gPlan(); P.mods={...(P.mods||{}), [k]:v}; gSheetClose(); gRegen(); setTimeout(gModsSheet,50); }
function gModEq(k){ const P=gPlan(), h=new Set((P.mods&&P.mods.have)||gProf().have); h.has(k)?h.delete(k):h.add(k); P.mods={...(P.mods||{}), have:[...h]}; gSheetClose(); gRegen(); setTimeout(gModsSheet,50); }
function gScratch(){ const g=G_(); gPlan(); Object.assign(g.plan,{mode:'custom', ex:[], name:'Custom workout'}); gSheetClose(); commit({skipXp:true}); setTimeout(()=>gAddSheet('plan'),60); }
function gSaveAs(where){ const L=where==='plan'?gPlan():null, src=where==='plan'?L.ex.map(e=>e.x):where; const name=(where==='plan'?L.name:'Workout')+' · '+nice(TODAY);
  G_().saved.push({id:'sv'+uid(), name, ex:src}); commit({skipXp:true}); toast('Saved · find it under ⇄ Swap'); }
function gLoadSaved(id){ const g=G_(), w=g.saved.find(s=>s.id===id); if(!w) return; gPlan(); g.plan.ex=gBuild(w.ex.filter(x=>GX[x]),{noExtras:1}); g.plan.name=w.name; g.plan.mode='custom'; gSheetClose(); commit({skipXp:true}); }
function gDelSaved(id){ const g=G_(); (g.trash ||= []).push({...g.saved.find(s=>s.id===id), savedTpl:1}); g.saved=g.saved.filter(s=>s.id!==id); gSheetClose(); commit({skipXp:true}); gSwapMenu(); }

/* exercise menu (plan or live) */
function gExMenu(where,i){ const L=where==='plan'?gPlan().ex:G_().live.ex, e=L[i], x=e.x, X=GX[x], pr=G_().pref[x]||0;
  gSheet(`<div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center">${gThumb(x)}<div><h2 class="g-sh-t" style="margin:0">${esc(X.n)}</h2><small class="sub">${X.p.map(m=>GMUS[m]).join(' · ')}</small></div></div>
    <div class="g-menu">
      <button onclick="gSheetClose();gExInfo('${x}')">📖 Instructions & history</button>
      <button onclick="gSwapSheet('${where}',${i})">⇄ Replace</button>
      ${where==='live'&&gLift(x)&&X.base?`<button onclick="gWarmAdd(${i})">🔥 Add warm-up set</button>`:''}
      ${where==='live'&&X.eq.includes('bb')?`<button onclick="gPlates(${i})">🏋️ Plate calculator</button>`:''}
      ${where==='live'?`<button onclick="gNote('${x}')">📝 Notes${G_().notes[x]?' ✓':''}</button><button onclick="gRirAsk(${i})">💬 How hard was it? (RiR)</button><button onclick="gSsSheet(${i})">🔗 Superset with…</button>`:''}
      <button onclick="gMove('${where}',${i},-1)" ${i===0?'disabled':''}>↑ Move up</button><button onclick="gMove('${where}',${i},1)" ${i===L.length-1?'disabled':''}>↓ Move down</button>
      ${e.grp?`<button onclick="gUngroup('${where}','${e.grp}')">⛓️‍💥 Unbundle superset</button>`:''}
      <button onclick="gPref('${x}',1)" class="${pr>0?'on':''}">👍 Recommend more</button><button onclick="gPref('${x}',-1)" class="${pr<0?'on':''}">👎 Recommend less</button>
      <button onclick="G_().excl['${x}']=true;gSheetClose();${where==='plan'?`gPlan().ex.splice(${i},1);commit({skipXp:true})`:`gRemove(${i})`};toast('Excluded · undo in Plan')">🚫 Exclude from all workouts</button>
      <button class="danger" onclick="${where==='plan'?`gPlan().ex.splice(${i},1);gSheetClose();commit({skipXp:true})`:`gRemove(${i})`}">🗑 Delete from this workout</button>
    </div>`); }
function gPref(x,v){ const g=G_(); g.pref[x] = g.pref[x]===v ? 0 : v; gSheetClose(); commit({skipXp:true}); toast(v>0?'Will show up more':'Will show up less'); }
function gMove(where,i,d){ const L=where==='plan'?gPlan().ex:G_().live.ex, j=i+d; if (j<0||j>=L.length) return; [L[i],L[j]]=[L[j],L[i]]; gSheetClose(); if (where==='live'){ gSaveLive(); gLiveRender(); } else commit({skipXp:true}); }
function gUngroup(where,grp){ const L=where==='plan'?gPlan().ex:G_().live.ex; for (const e of L) if (e.grp===grp) delete e.grp; gSheetClose(); if (where==='live'){ gSaveLive(); gLiveRender(); } else commit({skipXp:true}); }
function gSsSheet(i){ const L=G_().live.ex; gSheet(`<span class="tag">Superset</span><h2 class="g-sh-t">Pair ${esc(GX[L[i].x].n)} with</h2><div class="stack" style="gap:6px">${L.map((e,j)=>j===i?'':`<button class="pp-row" onclick="gSsMake(${i},${j})"><b>${esc(GX[e.x].n)}</b></button>`).join('')}</div>`); }
function gSsMake(i,j){ const L=G_().live.ex, a=L[i], b=L[j], gid=a.grp||b.grp||('s'+uid()); a.grp=b.grp=gid; L.splice(j,1); L.splice(L.indexOf(a)+1,0,b); gSheetClose(); gSaveLive(); gLiveRender(); }

function gRecoveryView(){ const R=gFatigue(); const rows=Object.keys(GMUS).sort((a,b)=>R[a].pct-R[b].pct);
  return `<div class="card sec"><div class="hdr"><h2>Muscle recovery</h2></div>${gBodyMap(R)}
    <div class="g-legend"><span style="--c:#2fbf71">Ready</span><span style="--c:#f5c542">Recovering</span><span style="--c:#ff6b3d">Fatigued</span></div></div>
  <div class="card sec"><div class="stack" style="gap:0">${rows.map(m=>`<button class="g-rr" onclick="gRecSheet('${m}')"><span>${GMUS[m]}</span><div class="g-bar"><i style="width:${R[m].pct}%;background:${gRecCol(R[m].pct)}"></i></div><b class="num">${R[m].pct}%</b><small>${R[m].h==null?'—':R[m].h<24?'today':Math.round(R[m].h/24)+'d ago'}</small></button>`).join('')}</div>
  <div class="help" style="margin-top:10px">Tap a muscle to mark it recovered if it feels fresh.</div></div>`; }
function gRecSheet(m){ const R=gFatigue(); gSheet(`<span class="tag">${GMUS[m]}</span><h2 class="g-sh-t">${R[m].pct}% recovered</h2><div class="help">Based on your last 7 days. Recovery usually takes 2–4 days after a hard session.</div>
  <button class="btn" style="margin-top:10px" onclick="G_().recOv['${m}']=Date.now();G_().plan=null;gSheetClose();commit({skipXp:true});toast('${GMUS[m]} marked recovered')">Mark as 100% recovered</button>
  ${G_().recOv[m]?`<button class="btn ghost sm" style="margin-top:6px" onclick="delete G_().recOv['${m}'];G_().plan=null;gSheetClose();commit({skipXp:true})">Undo override</button>`:''}`); }
const GBODY={"f":[["chest","518 416 510 551 580 580 678 555 706 473 620 416"],["chest","298 465 314 555 408 580 482 551 478 420 376 420"],["abs","686 633 673 571 588 596 600 641 604 833 657 788 665 698"],["abs","339 784 331 718 310 633 322 571 408 592 392 633 392 837"],["abs","563 592 580 641 584 780 584 927 563 984 551 1041 514 1078 510 845 506 673 510 571"],["abs","437 588 486 571 490 673 486 845 482 1073 445 1037 408 914 408 784 412 645"],["biceps","167 682 180 714 229 661 290 539 278 494 204 559"],["biceps","714 494 702 547 763 661 816 718 829 690 788 555"],["triceps","694 555 694 616 759 727 776 702 755 673"],["triceps","224 694 298 555 298 608 229 731"],["","555 237 506 335 506 392 616 400 706 449 694 367 633 351 584 306"],["","290 449 302 371 363 351 412 302 445 245 490 339 486 392 380 396"],["shoulders","784 531 796 478 792 412 759 380 710 363 722 429 714 473"],["shoulders","282 473 212 531 200 478 204 408 245 371 286 371 269 433"],["","424 29 400 118 420 196 461 233 498 253 547 224 576 192 592 102 571 24 498 0"],["","527 1102 543 1249 600 1102 620 1000 649 943 600 927 567 1045"],["","478 1106 449 1253 420 1159 404 1131 396 1073 380 1024 347 939 396 922 416 992 437 1053"],["quads","347 988 371 1082 371 1278 343 1371 310 1327 294 1200 282 1114 294 1008 322 947"],["quads","633 1057 645 1000 669 947 702 1012 710 1118 682 1331 653 1376 624 1286 620 1114"],["quads","388 1294 384 1122 412 1184 445 1294 429 1351 400 1461 363 1465 355 1400"],["quads","596 1457 555 1290 608 1139 612 1302 641 1396 629 1465"],["quads","327 1384 265 1457 257 1367 257 1273 269 1143 294 1335"],["quads","718 1131 739 1241 739 1404 727 1457 665 1384 702 1335"],["","339 1400 347 1433 355 1473 363 1510 351 1567 298 1567 273 1527 273 1473 302 1441"],["","657 1400 722 1478 722 1522 698 1571 649 1567 629 1510"],["calves","714 1604 735 1535 767 1612 796 1678 784 1878 796 1955 747 1955"],["calves","249 1947 278 1649 282 1604 261 1543 249 1576 224 1616 208 1678 220 1882 208 1955"],["calves","727 1951 698 1592 653 1584 641 1624 641 1653 657 1771"],["calves","355 1584 359 1624 359 1669 351 1722 351 1767 322 1820 306 1873 269 1947 273 1878 282 1804 286 1755 290 1698 298 1641 302 1588"],["","61 886 102 751 147 702 163 743 192 735 45 976 0 1000"],["","845 698 833 735 800 731 951 984 1000 1004 935 894 898 763"],["","776 722 776 776 804 841 853 898 922 1012 947 996"],["","69 1012 135 906 188 841 216 771 212 718 49 988"]],"b":[["","506 0 460 9 409 55 404 128 451 200 557 200 591 136 596 47 557 13"],["back","447 217 477 217 472 383 477 647 383 532 353 409 311 366 391 332 438 272"],["back","523 217 557 217 566 272 609 328 689 366 647 404 617 532 523 647 532 383"],["shoulders","294 370 230 391 174 443 183 536 243 494 272 464"],["shoulders","711 370 783 396 826 447 817 536 749 489 723 451"],["back","311 387 281 489 285 553 340 753 472 711 472 664 366 540 336 413"],["back","689 387 719 494 715 562 660 753 528 711 528 664 634 545 664 417"],["triceps","268 498 179 557 145 723 166 817 217 638 268 557"],["triceps","736 502 821 557 860 732 834 821 779 630 732 557"],["triceps","268 583 268 685 230 753 191 774 226 655"],["triceps","728 583 770 647 804 774 766 753 728 689"],["back","477 728 345 770 353 834 494 1021 468 830"],["back","523 728 655 770 647 834 506 1021 532 838"],["","864 757 911 834 932 940 1000 1064 962 1043 881 894 843 838"],["","136 757 89 838 68 936 0 1064 38 1043 123 885 157 830"],["","813 796 774 779 791 847 911 1038 932 1089 945 1047"],["","187 796 221 779 209 843 94 1030 68 1085 51 1047"],["glutes","447 996 302 1085 298 1187 315 1260 472 1213 494 1149"],["glutes","553 991 511 1145 523 1209 681 1260 698 1191 694 1085"],["","481 1230 447 1230 413 1255 451 1443 485 1357 489 1294"],["","519 1226 557 1234 591 1260 549 1443 519 1362 511 1294"],["hamstrings","289 1221 311 1294 366 1260 353 1353 345 1502 294 1583 289 1468 277 1413 272 1315"],["hamstrings","715 1217 694 1289 638 1260 655 1366 664 1502 711 1583 715 1477 728 1421 736 1319"],["hamstrings","387 1255 443 1460 404 1668 362 1528 370 1353"],["hamstrings","617 1255 634 1362 643 1532 600 1668 562 1464"],["","345 1532 311 1591 336 1664 374 1626"],["","664 1536 630 1630 668 1664 694 1591"],["calves","294 1604 285 1672 247 1796 238 1928 255 1970 285 1932 298 1800 319 1711 319 1668"],["calves","374 1651 353 1677 332 1719 311 1804 302 1919 340 2000 387 1906 391 1689"],["calves","630 1651 613 1685 617 1906 664 1996 706 1919 689 1796 668 1702"],["calves","706 1604 723 1685 757 1791 766 1928 745 1966 723 1936 706 1796 681 1681"],["calves","285 1957 302 1957 336 2017 306 2200 285 2136 268 1983"],["calves","698 1957 719 1957 736 1983 719 2132 702 2196 672 2021"]]};
function gBodyMap(R, hot){ const H=new Set(hot||[]), c=m=>m&&R[m]?gRecCol(R[m].pct):'var(--gb-base,#5a4680)';
  const side=(L,dx)=>`<g transform="translate(${dx} 0)">${L.map(([m,p])=>`<polygon points="${p}" fill="${c(m)}" stroke="${H.has(m)?'var(--fg)':'var(--gb-line,#140a22)'}" stroke-width="${H.has(m)?10:7}" stroke-linejoin="round"/>`).join('')}</g>`;
  return `<svg viewBox="0 0 2100 2110" class="g-body" role="img" aria-label="Recovery map, front and back">${side(GBODY.f,0)}${side(GBODY.b,1100)}<text x="500" y="2100" text-anchor="middle" class="g-bl">Front</text><text x="1600" y="2100" text-anchor="middle" class="g-bl">Back</text></svg>`; }

/* ---------- log ---------- */
let gLogAll=false;
function gLogView(){ const g=G_(), S2=g.sessions.slice().sort((a,b)=>(b.d+b.t0).localeCompare(a.d+a.t0)), streak=gWeekStreak();
  const wk=[...Array(5)].map((_,i)=>weekShift(isoWeek(TODAY),-4+i));
  return `<div class="g-stats sec"><div><b class="num">${g.sessions.length}</b><span>workouts</span></div><div><b class="num">${streak}</b><span>week streak</span></div><div><b class="num">${g.sessions.reduce((a,s)=>a+(s.prs||[]).length,0)}</b><span>records</span></div></div>
  <div class="card sec"><div class="g-wkrow">${wk.map(w=>{ const n=gWeekCount(w); return `<div class="g-wk"><div class="g-wkb">${Array.from({length:g.setup.days},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div><small>${w===isoWeek(TODAY)?'this wk':nice(weekMonday(w))}</small></div>`; }).join('')}</div></div>
  <div class="card sec"><div class="hdr"><h2>📜 History</h2></div>${S2.length?S2.slice(0,gLogAll?1e9:8).map(s=>{ const open=gLogOpen===s.id, mins=s.t1&&s.t0?Math.round((s.t1-s.t0)/6e4):0;
    return `<div class="g-log ${open?'open':''}" data-hold="gsess:${s.id}"><button class="g-log-h" onclick="gLogOpen=gLogOpen==='${s.id}'?null:'${s.id}';render()"><span><b>${esc(s.name)}</b><small>${nice(s.d)}${mins?` · ${mins} min`:''} · ${Math.round(gShowW(gVol(s))).toLocaleString()} ${gU()} · ${gCal(s)} cal${(s.prs||[]).length?` · 🏆 ${s.prs.length}`:''}</small></span><span class="sub">${open?'▾':'›'}</span></button>
      ${open?`<div class="g-log-b">${s.ex.map((e,ei)=>`<div class="g-log-e"><div class="row between"><b onclick="gExInfo('${e.x}')">${esc(GX[e.x]?.n||e.x)}${(s.prs||[]).includes(e.x)?' 🏆':''}${e.max?' · max effort':''}</b><button class="x" onclick="gLogDelEx('${s.id}',${ei})" aria-label="Remove exercise">✕</button></div>
          <div class="g-log-sets">${e.sets.map((z,zi)=>`<span class="g-ls">${z.t==='w'?'<em>W</em>':''}${GX[e.x]?.base?`<input inputmode="decimal" value="${gShowW(z.w)}" onchange="gLogSet('${s.id}',${ei},${zi},'w',this.value)">×`:''}<input inputmode="numeric" value="${z.r}" onchange="gLogSet('${s.id}',${ei},${zi},'r',this.value)">${GX[e.x]?.k==='cardio'?'min':GX[e.x]?.k==='t'||GX[e.x]?.k==='stretch'?'s':''}</span>`).join('')}</div>${e.rir!=null?`<small>RiR ${e.rir===4?'4+':e.rir}</small>`:''}</div>`).join('')}
        <label class="g-dur">Duration <input class="inp" inputmode="numeric" value="${mins}" onchange="gLogDur('${s.id}',this.value)"> min</label>
        <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn ghost sm" onclick="gSaveAs(${JSON.stringify(s.ex.map(e=>e.x)).replace(/"/g,'&quot;')})">☆ Save as workout</button><button class="btn ghost sm" onclick="gShare('${s.id}')">↗ Share</button><button class="btn ghost sm" onclick="gDelSession('${s.id}')">🗑 Delete</button></div></div>`:''}</div>`; }).join('')+(S2.length>8?`<button class="btn ghost sm" style="width:100%;margin-top:8px" onclick="gLogAll=!gLogAll;render()">${gLogAll?'Show less':`All ${S2.length} workouts`}</button>`:''):'<div class="empty">🏋️ First workout unlocks your log</div>'}
    ${g.trash.filter(s=>s.ex&&!s.savedTpl).length?infold('gtrash','Recently deleted',`${g.trash.filter(s=>s.ex&&!s.savedTpl).length}`,g.trash.filter(s=>s.ex&&!s.savedTpl).map(s=>`<div class="row between g-tr"><span>${esc(s.name)} · ${nice(s.d)}${s.discarded?' · discarded':''}</span><button class="btn ghost sm" onclick="gRestore('${s.id}')">Restore</button></div>`).join('')):''}</div>`; }
function gLogSet(sid,ei,zi,f,v){ const s=G_().sessions.find(x=>x.id===sid); if(!s) return; const z=s.ex[ei].sets[zi]; z[f]= f==='w'?Math.max(0,gFromU(v)):Math.max(0,parseInt(v)||0); commit({skipXp:true}); }
function gLogDur(sid,v){ const s=G_().sessions.find(x=>x.id===sid); if(!s) return; const m=parseInt(v)||0; if (m>0) s.t1=s.t0+m*6e4; commit({skipXp:true}); }
function gLogDelEx(sid,ei){ const s=G_().sessions.find(x=>x.id===sid); if(!s) return; (s.removedEx ||= []).push(s.ex[ei]); s.ex.splice(ei,1); commit({skipXp:true}); toast('Removed'); }
function gShare(sid){ const s=G_().sessions.find(x=>x.id===sid); if(!s) return; const t=`💪 ${s.name} · ${nice(s.d)}\n`+s.ex.map(e=>`${GX[e.x]?.n}: ${e.sets.filter(z=>z.t!=='w').map(z=>(z.w?gShowW(z.w)+'×':'')+z.r).join(', ')}`).join('\n')+`\n${Math.round(gShowW(gVol(s))).toLocaleString()} ${gU()} moved · Tega.exe`;
  if (IS_APP() && window.native?.share){ window.native.share({title:s.name, text:t}); return; }
  try { navigator.clipboard.writeText(t).then(()=>toast('Copied — paste it anywhere'),()=>gSheet(`<h2 class="g-sh-t">Copy this</h2><textarea class="inp" style="min-height:160px">${esc(t)}</textarea>`)); } catch(e){ gSheet(`<h2 class="g-sh-t">Copy this</h2><textarea class="inp" style="min-height:160px">${esc(t)}</textarea>`); } }

/* ---------- results / insights ---------- */
function gResultsView(){ const g=G_(), P={week:7,month:30,'6mo':182,year:365}[gPeriod], from=addDays(TODAY,-P+1), pfrom=addDays(from,-P);
  const inR=(s,a,b)=>s.d>=a&&s.d<=b, cur=g.sessions.filter(s=>inR(s,from,TODAY)), prev=g.sessions.filter(s=>inR(s,pfrom,addDays(from,-1)));
  const agg=L=>({n:L.length, vol:L.reduce((a,s)=>a+gVol(s),0), cal:L.reduce((a,s)=>a+gCal(s),0), min:L.reduce((a,s)=>a+(s.t1&&s.t0?(s.t1-s.t0)/6e4:0),0)});
  const A=agg(cur), B=agg(prev), d=(a,b)=>b?`<em class="${a>=b?'up':'dn'}">${a>=b?'▲':'▼'} ${Math.abs(Math.round((a-b)/b*100))}%</em>`:'';
  const sc=gScore(), sc30=gScore(addDays(TODAY,-30)), ms=gMStrength(), ms30=gMStrength(addDays(TODAY,-30)), mx=Math.max(1,...Object.values(ms));
  const wks=[...Array(8)].map((_,i)=>weekShift(isoWeek(TODAY),-7+i)), wv=wks.map(w=>g.sessions.filter(s=>isoWeek(s.d)===w).reduce((a,s)=>a+gVol(s),0)), wmx=Math.max(1,...wv);
  const BENCH=[['bench','Bench press',['bb_bench','db_bench','m_chest']],['squat','Squat',['squat','goblet','leg_press']],['dead','Deadlift',['deadlift','rdl','db_rdl']],['ohp','Overhead press',['ohp','db_sp','m_sp']]];
  const bsel=BENCH.find(b=>b[0]===gResX)||BENCH[0], bx=bsel[2].find(x=>gHist(x).length)||bsel[2][0], bh=gHist(bx).map(h=>Math.max(...h.sets.map(z=>g1rm(z.w,z.r))));
  const prs=g.sessions.flatMap(s=>(s.prs||[]).map(x=>({x,d:s.d}))).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,8);
  return `<div class="g-score sec"><span class="tag">Strength score${sc?` · <b style="color:${ARCOL[aRank(sc)]}">${aRank(sc)}-Rank</b>`:''}</span><b class="num">${sc||'—'}</b><small>${sc30&&sc?`${sc>=sc30?'▲':'▼'} ${Math.abs(sc-sc30)} vs 30 days ago`:'Log a few workouts to build your score'}</small></div>
  <div class="card sec"><div class="hdr"><h2>Workout report</h2></div><div class="g-opts" style="margin-bottom:10px">${[['week','Week'],['month','Month'],['6mo','6 months'],['year','Year']].map(([k,l])=>`<button class="${gPeriod===k?'on':''}" onclick="gPeriod='${k}';render()">${l}</button>`).join('')}</div>
    <div class="g-rep"><div><span>Workouts</span><b class="num">${A.n}</b>${d(A.n,B.n)}</div><div><span>Weight lifted</span><b class="num">${Math.round(gShowW(A.vol)).toLocaleString()}</b><small>${gU()}</small>${d(A.vol,B.vol)}</div><div><span>Calories</span><b class="num">${A.cal.toLocaleString()}</b>${d(A.cal,B.cal)}</div><div><span>Time</span><b class="num">${Math.round(A.min)}</b><small>min</small>${d(A.min,B.min)}</div></div></div>
  <div class="card sec"><div class="hdr"><h2>Benchmark lifts</h2><span class="sub">estimated 1-rep max</span></div><div class="g-opts" style="margin-bottom:8px">${BENCH.map(([k,l])=>`<button class="${gResX===k?'on':''}" onclick="gResX='${k}';render()">${l}</button>`).join('')}</div>
    ${bh.length>1?gChart(bh, v=>gShowW(v)+' '+gU()):`<div class="help keep note">${bh.length?`${esc(GX[bx].n)}: ${gShowW(bh[0])} ${gU()} est. max. One more session and the trend shows here.`:'Do one of these lifts to start tracking it.'}</div>`}</div>
  ${gVolumeCard()}${gBodyCard()}
  <div class="card sec"><div class="hdr"><h2>Muscle strength</h2><span class="sub">last 6 weeks</span></div><div class="stack" style="gap:8px">${Object.keys(GMUS).sort((a,b)=>ms[b]-ms[a]).map(m=>`<div class="g-rr"><span>${GMUS[m]}</span><div class="g-bar"><i style="width:${ms[m]/mx*100}%;background:${GMC[m]}"></i></div><b class="num">${ms[m]?`<em class="a-ml" style="color:${ARCOL[aMRank(ms[m])]}">${aMRank(ms[m])}</em> `:''}${ms[m]||'—'}</b><small>${ms[m]&&ms30[m]?(ms[m]>ms30[m]?'▲':ms[m]<ms30[m]?'▼':'＝'):''}</small></div>`).join('')}</div></div>
  <div class="card sec"><div class="hdr"><h2>Weekly volume</h2><span class="sub">${gU()} lifted</span></div><div class="g-vbars">${wv.map((v,i)=>`<div><i style="height:${Math.max(2,v/wmx*100)}%"></i><small>${i===7?'now':'-'+(7-i)}</small></div>`).join('')}</div></div>
  ${prs.length?`<div class="card sec"><div class="hdr"><h2>Recent records</h2></div><div class="stack" style="gap:6px">${prs.map(p=>{ const b=gBest(p.x); return `<button class="g-rec" onclick="gExInfo('${p.x}')"><span>🏆 ${esc(GX[p.x]?.n)}</span><b class="num">${b.w?gShowW(b.w)+'×'+b.r:b.r+' reps'}</b><small>${nice(p.d)}</small></button>`; }).join('')}</div></div>`:''}${gCalCard()}`; }
function gChart(pts, lab){ const mx=Math.max(...pts), mn=Math.min(...pts), W=300, H=110, xs=i=>14+i*(W-28)/(pts.length-1), ys=v=>H-16-(mx===mn?.5:(v-mn)/(mx-mn))*(H-36);
  return `<svg viewBox="0 0 ${W} ${H}" class="g-chart"><polyline points="${pts.map((v,i)=>`${xs(i)},${ys(v)}`).join(' ')}" fill="none" stroke="var(--accent2)" stroke-width="2.5" stroke-linejoin="round"/>${pts.map((v,i)=>`<circle cx="${xs(i)}" cy="${ys(v)}" r="3" fill="var(--accent2)"/>`).join('')}<text x="14" y="13" class="g-bl">${lab(mx)}</text><text x="14" y="${H-3}" class="g-bl">${lab(mn)}</text></svg>`; }

/* ---------- My Plan ---------- */
function gSetupView(){ const g=G_(), su=g.setup, ex=Object.keys(g.excl).filter(x=>g.excl[x]), prefd=Object.keys(g.pref).filter(x=>g.pref[x]);
  const opt=(k,v,l)=>`<button class="${su[k]===v?'on':''}" onclick="gSet('${k}',${typeof v==='number'?v:`'${v}'`})">${l}</button>`, tog=(k,l)=>`<button class="${su[k]?'on':''}" onclick="gSet('${k}',${!su[k]})">${l}</button>`;
  return `<div class="card sec g-set">
    <div class="g-q"><span>Fitness goal</span><div class="g-opts">${Object.entries(GGOAL).map(([k,o])=>opt('goal',k,o.n)).join('')}</div></div>
    <div class="g-q"><span>Training split</span><div class="g-opts">${Object.entries(GSPLIT).map(([k,o])=>opt('split',k,o.n)).join('')}</div></div>
    <div class="g-q"><span>Days per week</span><div class="g-opts">${[2,3,4,5,6].map(n=>opt('days',n,n)).join('')}</div></div>
    <div class="g-q"><span>Workout duration</span><div class="g-opts">${[15,30,45,60,75,90].map(n=>opt('mins',n,n+' min')).join('')}</div></div>
    <div class="g-q"><span>Experience</span><div class="g-opts">${[['new','Beginner'],['mid','Intermediate'],['adv','Advanced']].map(([k,l])=>opt('exp',k,l)).join('')}</div></div>
    <div class="g-q"><span>Workout preferences</span><div class="g-opts">${tog('warmup','Warm-up moves')}${tog('warm','Warm-up sets')}${tog('cool','Cool-down stretches')}${tog('cardio','Cardio finisher')}${tog('ss','Supersets')}</div></div>
    <div class="g-q"><span>Exercise variability</span><div class="g-opts">${[['low','Low'],['med','Balanced'],['high','High']].map(([k,l])=>opt('vary',k,l)).join('')}</div></div>
    <div class="g-q"><span>Focus (up to 3)</span><div class="g-opts">${Object.keys(GFOCUS).map(f=>`<button class="${(su.focus||[]).includes(f)?'on':''}" onclick="gFocus('${f}')">${f[0].toUpperCase()+f.slice(1)}</button>`).join('')}</div></div>
    <div class="g-q"><span>Injuries & limitations</span><div class="g-opts">${Object.entries(GINJ).map(([k,[l]])=>`<button class="${(su.inj||[]).includes(k)?'on':''}" onclick="gInj('${k}')">${l}</button>`).join('')}</div></div>
    <div class="g-q"><span>Units</span><div class="g-opts">${opt('unit','lb','lb')}${opt('unit','kg','kg')}</div></div>
    <div class="g-q"><span>Body weight <small class="sub">(for calories & strength score)</small></span><input class="inp" inputmode="decimal" value="${esc(su.bw||'')}" placeholder="${gU()}" onchange="G_().setup.bw=this.value.trim();commit({skipXp:true})"></div>
    <div class="g-q"><span>Your numbers <small class="sub">(working weight for ~8 reps)</small></span>${gLiftInputs()}</div></div>
  <div class="card sec"><div class="hdr"><h2>Gym profiles</h2></div>
    ${g.profiles.map(p=>`<div class="g-pf ${p.id===g.prof?'on':''}"><div class="row between"><button class="g-pf-n" onclick="G_().prof='${p.id}';G_().plan=null;commit({skipXp:true})">${p.id===g.prof?'● ':'○ '}${esc(p.name)}</button>${p.id!=='main'?`<button class="x" onclick="gProfDel('${p.id}')" aria-label="Remove">✕</button>`:''}</div>
      <div class="g-eq">${Object.entries(GEQ).map(([k,l])=>`<button class="${gOwns(p,k)?'on':''}" onclick="gEq('${p.id}','${k}')">${l}${GPORT.has(k)?' ✈︎':''}</button>`).join('')}</div></div>`).join('')}
    <button class="btn ghost sm" onclick="gProfAdd()">+ Add a profile (hotel, home…)</button></div>
  <div class="card sec">${infold('glib','Exercise library',`${Object.keys(GX).length}`,gLibrary())}</div>
  ${ex.length||prefd.length?`<div class="card sec"><div class="hdr"><h2>Your exercise preferences</h2></div>${ex.map(x=>`<div class="row between g-tr"><span>🚫 ${esc(GX[x]?.n||x)}</span><button class="btn ghost sm" onclick="delete G_().excl['${x}'];commit({skipXp:true})">Bring back</button></div>`).join('')}${prefd.map(x=>`<div class="row between g-tr"><span>${g.pref[x]>0?'👍':'👎'} ${esc(GX[x]?.n||x)}</span><button class="btn ghost sm" onclick="G_().pref['${x}']=0;commit({skipXp:true})">Reset</button></div>`).join('')}</div>`:''}
  <button class="btn ghost sm sec" onclick="G_().setup.done=false;gStep=0;render()">Redo the setup questions</button>`; }
function gLibrary(){ const groups=[...Object.entries(GMUS).map(([m,l])=>[l,Object.keys(GX).filter(x=>GX[x].p[0]===m&&GX[x].k!=='stretch')]),['Cardio',Object.keys(GX).filter(x=>GX[x].k==='cardio')],['Stretching & mobility',Object.keys(GX).filter(x=>GX[x].k==='stretch')]];
  return groups.map(([l,xs])=>`<details class="g-addm"><summary>${l} <span class="sub">${xs.length}</span></summary><div class="stack" style="gap:5px">${xs.map(x=>`<button class="pp-row" onclick="gExInfo('${x}')"><b>${esc(GX[x].n)}${gHas(x)?'':' <span class="sub">· not in your gym</span>'}</b></button>`).join('')}</div></details>`).join(''); }
function gLiftInputs(){ const L=G_().setup.lifts||{}, u=gU(); return `<div class="g-lifts">${[['bench','Bench press'],['squat','Squat'],['db','Dumbbell press (each)']].map(([k,l])=>`<label>${l}<input class="inp" inputmode="decimal" value="${esc(L[k]||'')}" placeholder="${u}" onchange="(G_().setup.lifts ||= {})['${k}']=this.value.trim();G_().plan=null;commit({skipXp:true})"></label>`).join('')}</div>`; }
function gSet(k,v){ const su=G_().setup; su[k]=v; if (k==='split') G_().splitIdx=0; G_().plan=null; commit({skipXp:true}); }
function gFocus(f){ const su=G_().setup, F=su.focus||[]; su.focus = F.includes(f)?F.filter(x=>x!==f):F.concat(f).slice(-3); G_().plan=null; commit({skipXp:true}); }
function gInj(k){ const su=G_().setup, I=su.inj||[]; su.inj = I.includes(k)?I.filter(x=>x!==k):I.concat(k); G_().plan=null; commit({skipXp:true}); }
function gOwns(p,k){ return p.have.includes(k) || (GPORT.has(k) && G_().profiles.some(q=>q.have.includes(k))); }
function gEq(pid,k){ const p=G_().profiles.find(x=>x.id===pid); if(!p) return; if (GPORT.has(k)){ const on=!gOwns(p,k); for (const q of G_().profiles) q.have=q.have.filter(x=>x!==k).concat(on?[k]:[]); G_().plan=null; commit({skipXp:true}); return; } p.have = p.have.includes(k)?p.have.filter(x=>x!==k):p.have.concat(k); G_().plan=null; commit({skipXp:true}); }
function gProfAdd(){ const g=G_(), id='p'+uid(); g.profiles.push({id, name:g.profiles.length===1?'Hotel / travel':'Profile '+g.profiles.length, have:GPROF.hotel.slice()}); g.prof=id; g.plan=null; commit({skipXp:true}); toast('Added — tick what this place has'); }
function gProfDel(id){ const g=G_(); g.profiles=g.profiles.filter(p=>p.id!==id); if (g.prof===id) g.prof='main'; g.plan=null; commit({skipXp:true}); }
function gProfSheet(){ const g=G_(); gSheet(`<h2 class="g-sh-t">Where are you training?</h2><div class="stack" style="gap:8px">${g.profiles.map(p=>`<button class="pp-row ${p.id===g.prof?'on':''}" onclick="G_().prof='${p.id}';G_().plan=null;gSheetClose();commit({skipXp:true})"><b>${esc(p.name)}</b><small>${p.have.map(k=>GEQ[k]).join(', ')}</small></button>`).join('')}<button class="btn ghost sm" onclick="gSheetClose();gTab='plan';gProfAdd()">+ New profile</button></div>`); }

/* ---------- setup questions (first run) ---------- */
function gWizard(){ const su=G_().setup, steps=[
   ['What’s your fitness goal?', Object.entries(GGOAL).map(([k,o])=>[k,o.n,k==='lean'?'Recommended for modeling — tight waist, wide shoulders, visible abs':k==='muscle'?'More size everywhere':k==='strength'?'Heavier weights, fewer reps':k==='body'?'Size + symmetry, more isolation work':'Feel good, move well']), 'goal'],
   ['How do you like to split it?', Object.entries(GSPLIT).map(([k,o])=>[k,o.n,k==='full'?'Best for 3 days a week — trains whatever is most recovered':k==='ul'?'Alternate upper and lower days':'Rotate push, pull and legs']), 'split'],
   ['How many days a week?', [2,3,4,5,6].map(n=>[n,`${n} days`, n===3?'Your Q4 goal':'']), 'days'],
   ['How long per workout?', [30,45,60,75,90].map(n=>[n,n<60?`${n} minutes`:n===60?'1 hour':n===75?'1 hour 15':'1 hour 30', `${({30:4,45:5,60:6,75:7,90:8})[n]} exercises`]), 'mins'],
   ['What’s your experience?', [['new','Beginner','Under 6 months of lifting'],['mid','Intermediate','6 months – 2 years'],['adv','Advanced','2+ years, consistent']], 'exp'],
   ['Where do you train?', [['full','Commercial gym','Barbells, dumbbells, cables, machines'],['db','Home gym','Dumbbells + bench'],['hotel','Hotel gym','Dumbbells, bench, treadmill'],['home','No equipment','Bodyweight & bands']], 'equip'],
   ['Body parts to bring up?', null, 'focus'],
   ['Any injuries to work around?', null, 'inj'],
   ['Workout preferences', null, 'prefs'],
   ['Know your numbers?', null, 'lifts']];
  const [q,opts,key]=steps[gStep], last=gStep===steps.length-1;
  const chip=(on,l,act)=>`<button class="g-wz-o ${on?'on':''}" onclick="${act}"><b>${l}</b></button>`;
  const body = key==='focus' ? `<div class="g-wz-grid">${Object.keys(GFOCUS).map(f=>chip((su.focus||[]).includes(f),f[0].toUpperCase()+f.slice(1),`gFocus('${f}')`)).join('')}</div><div class="help keep">Pick up to 3. They get trained a bit more often.</div>`
    : key==='inj' ? `<div class="g-wz-grid">${Object.entries(GINJ).map(([k,[l]])=>chip((su.inj||[]).includes(k),l,`gInj('${k}')`)).join('')}</div><div class="help keep">Exercises that load these get left out. Skip if none.</div>`
    : key==='prefs' ? `<div class="g-wz-grid">${[['warmup','Warm-up moves'],['warm','Warm-up sets'],['cool','Cool-down stretches'],['cardio','Cardio finisher'],['ss','Supersets']].map(([k,l])=>chip(su[k],l,`gSet('${k}',${!su[k]})`)).join('')}</div><div class="help keep">Supersets pair two exercises back-to-back to save time. Cardio finisher helps you lean out.</div>`
    : key==='lifts' ? `<div class="g-opts" style="margin-bottom:10px">${['lb','kg'].map(u=>`<button class="${su.unit===u?'on':''}" onclick="G_().setup.unit='${u}';render()">${u}</button>`).join('')}</div>${gLiftInputs()}<label class="g-dur" style="margin-top:8px">Body weight <input class="inp" inputmode="decimal" value="${esc(su.bw||'')}" placeholder="${gU()}" onchange="G_().setup.bw=this.value.trim()"></label><div class="help keep">The weight you can do about 8 clean reps with. Skip what you don't know — the first workouts start light and learn from what you log.</div>`
    : `<div class="stack" style="gap:8px">${opts.map(([v,l,sub])=>`<button class="g-wz-o ${su[key]===v?'on':''}" onclick="gWz('${key}',${typeof v==='number'?v:`'${v}'`})"><b>${l}</b>${sub?`<small>${sub}</small>`:''}</button>`).join('')}</div>`;
  return `<div class="card sec g-wz"><div class="g-wz-p">${steps.map((_,i)=>`<i class="${i<=gStep?'on':''}"></i>`).join('')}</div>
    <span class="tag">💪 Gym setup · ${gStep+1} of ${steps.length}</span><h2 class="g-wz-q">${q}</h2>${body}
    <div class="row between" style="margin-top:14px">${gStep?`<button class="btn ghost sm" onclick="gStep--;render()">Back</button>`:'<span></span>'}<button class="btn" onclick="${last?'gWzDone()':'gStep++;render()'}">${last?'Build my workout':'Next'}</button></div></div>`; }
function gWz(k,v){ const g=G_(); g.setup[k]=v; if (k==='equip'){ g.profiles[0].have=GPROF[v].slice(); g.profiles[0].name={full:'My gym',db:'Home gym',hotel:'Hotel gym',home:'No equipment'}[v]; g.prof='main'; } gStep++; render(); }
function gWzDone(){ const g=G_(); g.setup.done=true; g.plan=null; gTab='workout'; commit({skipXp:true}); toast('Your first workout is ready'); }

/* ---------- sheets ---------- */
function gSheet(html){ pxNeed(); gSheetClose(); _sheetFn=null; const m=document.createElement('div'); m.className='modal g-modal'; m.id='g-sheet'; m.addEventListener('click',e=>{ if(e.target===m) gSheetClose(); }); m.innerHTML=`<div class="card ci-card g-sheet"><button class="x g-sh-x" onclick="gSheetClose()" aria-label="Close">✕</button>${html}</div>`; document.body.appendChild(m); try { tidyHelp(m); } catch(e){} }
/* b331: fewer words on screen — a visible note of 10+ words folds into a small ⓘ; tap it to read. Data lines and empty states stay. Runs after every render and every sheet, so new text follows the same rule. */
const HELP_SEL='.help.keep.note:not(.hx), .tt-sea-f, .tt-foot, .lt-key';   // plain .help is hidden app-wide since b183; b344: how-to .help.keep is gone too — only .note (real info) stays, long ones fold into ⓘ
function tidyHelp(root){ if (!root) return; for (const el of root.querySelectorAll(HELP_SEL)){ if (el.dataset.hx) continue; const t=(el.innerText||el.textContent||'').trim(); if (t.split(/\s+/).length<10 || el.querySelector('input,button,select,textarea,a') || el.closest('.lt-empty')) continue;
    el.dataset.hx='1'; el.classList.add('hx'); const b=document.createElement('button'); b.className='hx-b'; b.type='button'; b.setAttribute('aria-label','More info'); b.textContent='ⓘ'; b.onclick=e=>{ e.stopPropagation(); el.classList.toggle('open'); b.classList.toggle('on'); }; el.before(b); } }
function gSheetClose(){ document.getElementById('g-sheet')?.remove(); _sheetFn=null; }
// a sheet that redraws itself after any change made inside it (shop, season, stats, quest log)
let _sheetFn=null;
function gSheetLive(fn){ pxNeed(); gSheet(fn()); _sheetFn=fn; }
function gSheetRefresh(){ if (!_sheetFn) return; const c=document.querySelector('#g-sheet .g-sheet'); if (!c){ _sheetFn=null; return; } const y=c.scrollTop; try { c.innerHTML=`<button class="x g-sh-x" onclick="gSheetClose()" aria-label="Close">✕</button>${_sheetFn()}`; tidyHelp(c); c.scrollTop=y; } catch(e){} }
function gExInfo(x){ const X=GX[x]; if(!X) return; const H=gHist(x), b=gBest(x), pts=H.map(h=>Math.max(...h.sets.map(z=>X.base?g1rm(z.w,z.r):z.r))), sug=gSuggest(x).filter(z=>z.t!=='w');
  gSheet(`<div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center">${gThumb(x)}<div><span class="tag">${X.p.map(m=>GMUS[m]).join(' · ')||(X.k==='cardio'?'Cardio':'')}${X.s.length?` <span class="sub">+ ${X.s.map(m=>GMUS[m]).join(', ')}</span>`:''}</span><h2 class="g-sh-t" style="margin:0">${esc(X.n)}</h2></div></div>
    <div class="sub" style="font-size:12.5px">${X.eq.map(e=>GEQ[e]).join(' + ')} · ${({c:'compound',i:'isolation',t:'timed hold',cardio:'cardio',stretch:'stretch'})[X.k]}${X.side?' · per side':''} · rest ${gRestFor(x)}s</div>
    ${GXIMG.has(x)?`<div class="g-demo"><img src="${gImg(x,0)}" alt="${esc(X.n)}, start" onerror="this.parentNode.remove()"><img src="${gImg(x,1)}" alt="${esc(X.n)}, finish" onerror="this.remove()"></div>`:''}<div class="g-cue">${esc(X.cue)}</div>
    <a class="btn ghost sm" href="${gVidUrl(x)}" target="_blank" rel="noopener">▶ Watch how to do it</a>
    ${gLift(x)?`<div class="g-sh-sec">Recommended next time</div><div class="g-best" style="background:var(--card2)">${sug.length} × ${sug[0].r}${X.base?` @ ${gShowW(sug[0].w)} ${gU()}`:''}${gEst(x)?` · est. max ${gShowW(gEst(x))} ${gU()}`:''}</div>`:''}
    ${pts.length>1?`<div class="g-sh-sec">Progress</div>`+gChart(pts, v=>X.base?gShowW(v)+' '+gU()+' est. max':Math.round(v)+' reps'):''}
    ${b.e||b.r?`<div class="g-sh-sec">Records</div><div class="g-recs"><div><span>Est. max</span><b>${b.e?gShowW(b.e)+' '+gU():'—'}</b></div><div><span>Heaviest</span><b>${b.bw?gShowW(b.bw)+' '+gU():'—'}</b></div><div><span>Best set</span><b>${b.w?gShowW(b.w)+'×'+b.r:b.r}</b></div><div><span>Best volume</span><b>${b.vol?Math.round(gShowW(b.vol)).toLocaleString():'—'}</b></div></div>`:''}
    ${H.length?`<div class="g-sh-sec">History</div><div class="stack" style="gap:4px">${H.slice(-6).reverse().map(h=>`<div class="row between g-hrow"><span>${nice(h.d)}${h.max?' · max':''}</span><small>${h.sets.map(z=>X.k==='t'||X.k==='stretch'?z.r+'s':X.k==='cardio'?z.r+' min':(z.w?gShowW(z.w)+'×':'')+z.r).join(' · ')}${h.rir!=null?` · RiR ${h.rir}`:''}</small></div>`).join('')}</div>`:''}
    ${G_().notes[x]?`<div class="g-sh-sec">Your notes</div><div class="help keep note">${esc(G_().notes[x])}</div>`:''}
    <div class="g-menu" style="margin-top:6px"><button onclick="gPref('${x}',1)">👍 Recommend more</button><button onclick="gPref('${x}',-1)">👎 Recommend less</button><button onclick="G_().excl['${x}']=true;G_().plan=null;gSheetClose();commit({skipXp:true});toast('Excluded · undo in Plan')">🚫 Exclude</button></div>`); }
function gAlts(x, inUse, sort){ const m=GX[x].p[0]||null, k=GX[x].k; let L=Object.keys(GX).filter(y=>y!==x&&!inUse.includes(y)&&gHas(y)&&!G_().excl[y]&&!gInjured(y)&&(m?GX[y].p.includes(m):GX[y].k===k));
  const cnt=y=>gHist(y).length; if (sort==='logged') L.sort((a,b)=>cnt(b)-cnt(a)); else if (sort==='new') L=L.filter(y=>!cnt(y)); else { const g=G_(), sc=y=>(GX[y].p[0]===m?4:0)+(GX[y].k===k?2:0)+(g.pref[y]||0)*3+Math.min(3,cnt(y))*.5; L.sort((a,b)=>sc(b)-sc(a)); } return L; }
let gAltSort='best';
function gSwapSheet(where,i){ const L=where==='plan'?gPlan().ex:G_().live.ex, cur=L[i].x, alts=gAlts(cur, L.map(e=>e.x), gAltSort);
  gSheet(`<span class="tag">Replace</span><h2 class="g-sh-t">${esc(GX[cur].n)}</h2><div class="g-opts">${[['best','Best match'],['logged','Most logged'],['new','Never logged']].map(([k,l])=>`<button class="${gAltSort===k?'on':''}" onclick="gAltSort='${k}';gSwapSheet('${where}',${i})">${l}</button>`).join('')}</div>
    <div class="stack" style="gap:6px">${alts.length?alts.map(y=>`<button class="pp-row g-alt" onclick="gSwap('${where}',${i},'${y}')">${gThumb(y)}<span><b>${(G_().pref[y]||0)>0?'♥ ':''}${esc(GX[y].n)}</b><small>${GX[y].eq.map(e=>GEQ[e]).join(' + ')}${gHist(y).length?` · logged ${gHist(y).length}×`:''}</small></span></button>`).join(''):'<div class="empty">Nothing else fits your equipment.</div>'}</div>`); }
function gSwap(where,i,y){ const L=where==='plan'?gPlan().ex:G_().live.ex; L[i]={x:y, sets:gSuggest(y), grp:L[i].grp}; if (where==='live') L[i].sets.forEach(z=>z.ok=false); gSheetClose(); if (where==='live'){ gSaveLive(); gLiveRender(); } else commit({skipXp:true}); }
let gAddQ='', gAddCat='muscle';
function gAddSheet(where){ const L=where==='plan'?gPlan().ex:G_().live.ex, inUse=L.map(e=>e.x), q=gAddQ.toLowerCase();
  const ok=x=>!inUse.includes(x)&&(!q||GX[x].n.toLowerCase().includes(q)), mine=x=>gHas(x);
  const groups = gAddCat==='all' ? [['All exercises',Object.keys(GX).filter(ok).sort((a,b)=>GX[a].n.localeCompare(GX[b].n))]] : gAddCat==='cat' ? [['Strength',Object.keys(GX).filter(x=>ok(x)&&gLift(x))],['Core holds',Object.keys(GX).filter(x=>ok(x)&&GX[x].k==='t')],['Cardio',Object.keys(GX).filter(x=>ok(x)&&GX[x].k==='cardio')],['Stretching & mobility',Object.keys(GX).filter(x=>ok(x)&&GX[x].k==='stretch')]] : Object.entries(GMUS).map(([m,l])=>[l,Object.keys(GX).filter(x=>ok(x)&&GX[x].p[0]===m&&GX[x].k!=='stretch')]);
  gSheet(`<span class="tag">Add exercise</span><input class="inp" id="g-addq" placeholder="Search" value="${esc(gAddQ)}" oninput="gAddQ=this.value;gAddSheet('${where}');const i=document.getElementById('g-addq');i.focus();i.setSelectionRange(i.value.length,i.value.length)">
    <div class="g-opts">${[['muscle','By muscle'],['all','All'],['cat','Categories']].map(([k,l])=>`<button class="${gAddCat===k?'on':''}" onclick="gAddCat='${k}';gAddSheet('${where}')">${l}</button>`).join('')}</div>
    ${groups.map(([l,xs])=>xs.length?`<details class="g-addm" ${q||gAddCat==='all'?'open':''}><summary>${l} <span class="sub">${xs.length}</span></summary><div class="stack" style="gap:5px">${xs.map(x=>`<button class="pp-row g-alt" onclick="gAdd('${where}','${x}')">${gThumb(x)}<span><b>${esc(GX[x].n)}</b><small>${GX[x].eq.map(e=>GEQ[e]).join(' + ')}${mine(x)?'':' · not in this gym'}</small></span></button>`).join('')}</div></details>`:'').join('')}`); }
function gAdd(where,x){ const L=where==='plan'?gPlan().ex:G_().live.ex; L.push({x, sets:gSuggest(x)}); gAddQ=''; gSheetClose(); if (where==='live'){ gSaveLive(); gLiveRender(); } else commit({skipXp:true}); }

/* ---------- live workout ---------- */
let gTick=null;
function gStart(){ const g=G_(); if (!g.live){ glOpen={}; const P=gPlan(); g.live={id:'w'+uid(), d:TODAY, t0:Date.now(), name:P.name, mode:P.mode, ex:P.ex.map(e=>({x:e.x, grp:e.grp, max:e.max, blk:e.blk, sets:e.sets.map(s=>({w:s.w, r:s.r, t:s.t||'n', ok:false}))})), restEnd:0}; gSaveLive(); } gLiveOpen(); }
function gSaveLive(){ clearTimeout(gSaveLive.t); gSaveLive.t=setTimeout(()=>commit({skipXp:true}),250); }
function gLiveOpen(){ let m=document.getElementById('g-live'); if(!m){ m=document.createElement('div'); m.id='g-live'; document.body.appendChild(m); } document.body.classList.add('g-noscroll'); gLiveRender(); clearInterval(gTick); gTick=setInterval(gLiveTick,500); }
function gLiveClose(){ document.getElementById('g-live')?.remove(); document.body.classList.remove('g-noscroll'); clearInterval(gTick); render(); }
function gPrevTxt(x){ const H=gHist(x), l=H[H.length-1]; if(!l) return ''; const X=GX[x]; return l.sets.map(z=>X.k==='t'||X.k==='stretch'?z.r+'s':X.k==='cardio'?z.r+' min':(z.w?gShowW(z.w)+'×':'')+z.r).join(', '); }
/* ---------- live workout: dungeon HUD, focus card, damage pops, rest ring ---------- */
let glOpen={};
const glDmg = (x,z) => { const X=GX[x]; if (!X||X.k==='cardio'||X.k==='stretch') return 0; return Math.round(X.base ? z.w*z.r : z.r*gBodyLb()*.5); };
function glActive(L){ const i=L.ex.findIndex(e=>e.sets.some(z=>!z.ok)); return i<0?L.ex.length-1:i; }
function glNext(L){ for (const e of L.ex){ let n=0; for (const z of e.sets){ if (z.t!=='w') n++; if (!z.ok){ const X=GX[e.x]; return `${X.n} · ${z.t==='w'?'warm-up':'set '+n} · ${X.k==='cardio'?z.r+' min':(!X.base?'':gShowW(z.w)+' '+gU()+' × ')+z.r+(X.k==='t'||X.k==='stretch'?'s':'')}`; } } } return 'Last set done. Hit Finish.'; }
function glPop(txt, crit){ const m=document.getElementById('g-live'); if(!m) return; const d=document.createElement('div'); d.className='gl-pop'+(crit?' crit':''); d.textContent=txt; m.appendChild(d); setTimeout(()=>d.remove(),1300); }
function glHud(L){ let dmg=0, ok=0, all=0, prs=0; const segs=[];
  L.ex.forEach(e=>{ const b=gBest(e.x); let top=0; e.sets.forEach(z=>{ all++; if (z.ok){ ok++; dmg+=glDmg(e.x,z); if (GX[e.x]?.base) top=Math.max(top,g1rm(z.w,z.r)); } segs.push(`<i class="${z.ok?'on':''} ${z.t==='w'?'w':''}" style="--mc:${GMC[GX[e.x]?.p[0]]||'#7cc8ff'}"></i>`); }); if (b.e && top>b.e+.01) prs++; });
  let B=null; try { B=aBoss(); } catch(e){} const hp=B?Math.max(0,B.hp-dmg-prs*B.max*.05):0;
  return `<div class="gl-hud"><div class="gl-seg">${segs.join('')}</div>
    ${B?`<div class="gl-boss"><span>🗿</span><i><b style="width:${Math.round(hp/B.max*100)}%"></b></i><span class="num">${Math.round(gShowW(hp)/1000*10)/10}k HP</span></div>`:''}
    <div class="gl-hr"><span>⚔️ <b class="num">${Math.round(gShowW(dmg)).toLocaleString()}</b> dmg</span><span>${prs?`💥 <b class="num">${prs}</b> crit${prs>1?'s':''}`:`<b class="num">${ok}/${all}</b> sets`}</span><span>✨ <b class="num">+${25+prs*10}</b> XP</span></div></div>`; }
function gLiveRender(){ const m=document.getElementById('g-live'), L=G_().live; if(!m||!L) return; const sc=m.querySelector('.gl-body')?.scrollTop||0;
  const done=L.ex.reduce((a,e)=>a+e.sets.filter(z=>z.ok).length,0), all=L.ex.reduce((a,e)=>a+e.sets.length,0);
  const act=glActive(L), act2=L.ex[act]?.grp; let nxSet=false;
  let prevGrp=null; const cards=L.ex.map((e,i)=>{ const X=GX[e.x], prev=gPrevTxt(e.x), t=X.k==='t'||X.k==='stretch', cardio=X.k==='cardio', bw=!X.base, gs=e.grp&&e.grp!==prevGrp, ge=e.grp&&L.ex[i+1]?.grp!==e.grp; prevGrp=e.grp; let n=0;
    const fin=e.sets.every(z=>z.ok), isAct=i===act||(act2&&e.grp===act2), mc=GMC[X.p[0]]||'#7cc8ff';
    if (fin && !glOpen[i]) return `${gs?`<div class="gl-ss"><span>🔗 Superset</span>`:''}<button class="gl-ex gl-clr" style="--mc:${mc}" onclick="glOpen[${i}]=1;gLiveRender()">${gThumb(e.x)}<span><b>${esc(X.n)}</b><small>CLEARED · ${e.sets.filter(z=>z.t!=='w').length} sets${glDmg(e.x,e.sets[0])?` · ${Math.round(gShowW(e.sets.reduce((a,z)=>a+glDmg(e.x,z),0))).toLocaleString()} dmg`:''}</small></span><em>✓</em></button>${ge?'</div>':''}`;
    return `${gs?`<div class="gl-ss"><span>🔗 Superset</span>`:''}<div class="gl-ex ${fin?'done':''} ${e.grp?'in-ss':''} ${isAct?'act':'idle'}" style="--mc:${mc}">
    <div class="gl-eh"><button class="gl-en" onclick="gExInfo('${e.x}')">${gThumb(e.x)}<span><b>${esc(X.n)}${e.max?' <em class="g-max">MAX EFFORT</em>':''}</b><small>${X.side?'per side · ':''}${prev?`last: ${prev}`:X.p.map(p=>GMUS[p]).join(' · ')}</small></span></button><button class="g-ic" onclick="gExMenu('live',${i})" aria-label="More">⋯</button></div>
    ${!cardio?`<button class="gl-restchip" onclick="gRestEdit('${e.x}')">⏱ Rest ${gFmt(gRestFor(e.x))}</button>`:''}${G_().notes[e.x]?`<div class="gl-note">📝 ${esc(G_().notes[e.x])}</div>`:''}
    <div class="gl-sets"><div class="gl-row gl-hd"><span>Set</span><span>${cardio||t||bw?'':gU()}</span><span>${cardio?'min':t?'sec':'reps'}</span><span></span></div>
    ${e.sets.map((z,j)=>{ const lab=z.t==='w'?'W':z.t==='max'?'MAX':String(++n); const nx=isAct&&!z.ok&&!nxSet; if (nx) nxSet=true; return `<div class="gl-row ${z.ok?'ok':''} ${z.t==='w'?'warm':''} ${z.t==='max'?'maxs':''} ${nx?'nx':''}"><span class="gl-sn">${lab}</span>
      ${t||bw||cardio?`<span class="gl-bw">${bw&&!t&&!cardio?'BW':''}</span>`:`<span class="gl-st"><button onclick="gAdj(${i},${j},'w',-1)">−</button><input inputmode="decimal" value="${gShowW(z.w)}" onchange="gIn(${i},${j},'w',this.value)"><button onclick="gAdj(${i},${j},'w',1)">+</button></span>`}
      <span class="gl-st"><button onclick="gAdj(${i},${j},'r',-1)">−</button><input inputmode="numeric" value="${z.r}" onchange="gIn(${i},${j},'r',this.value)"><button onclick="gAdj(${i},${j},'r',1)">+</button></span>
      <button class="gl-ok" onclick="gTick1(${i},${j})" aria-label="Set done">${z.ok?'✓':''}</button></div>`; }).join('')}
    ${e.max?`<div class="gl-note">🔥 Max effort: on the MAX set, do as many clean reps as you can. It recalibrates your weights.</div>`:''}
    <div class="row" style="gap:6px">${fin&&glOpen[i]?`<button class="btn ghost sm" onclick="delete glOpen[${i}];gLiveRender()">Collapse</button>`:''}<button class="btn ghost sm" onclick="gSetAdd(${i})">+ Set</button>${e.sets.length>1?`<button class="btn ghost sm" onclick="gSetDel(${i})">− Set</button>`:''}${e.rir!=null?`<span class="gl-rir">RiR ${e.rir===4?'4+':e.rir}</span>`:''}</div></div></div>${ge?'</div>':''}`; }).map((h,i)=>gBlkHdr(L.ex[i],L.ex[i-1])+h).join('');
  m.innerHTML=`<div class="gl-top"><button class="gl-min" onclick="gDiscardAsk()" aria-label="Discard">✕</button><div class="gl-tt"><b id="gl-clock" class="num">0:00</b><small>${esc(L.name)} · ${done}/${all} sets</small></div><button class="gl-min" onclick="gLiveClose()" aria-label="Minimize">⌄</button><button class="gl-min" onclick="gAddSheet('live')" aria-label="Add exercise">＋</button><button class="btn sm gl-fin" onclick="gFinishAsk()">Finish</button></div>${glHud(L)}
  <div class="gl-body">${cards}<button class="btn ghost" style="width:100%;justify-content:center;margin:6px 0 100px" onclick="gAddSheet('live')">+ Add exercise</button></div>
  <div class="gl-rest" id="gl-rest" hidden><div class="gl-rr"><svg viewBox="0 0 64 64" class="gl-ring"><circle cx="32" cy="32" r="28" class="bg"/><circle cx="32" cy="32" r="28" class="fg" id="gl-rfill" pathLength="100"/></svg><b id="gl-rtime" class="num">0:00</b></div>
    <div class="gl-rn"><small>RECOVERING · NEXT</small><b>${esc(glNext(L))}</b><div class="row" style="gap:6px;margin-top:6px"><button class="btn ghost sm" onclick="gRest(-15)">−15</button><button class="btn ghost sm" onclick="gRest(15)">+15</button><button class="btn sm" onclick="gRest(0,true)">Skip</button></div></div></div>`;
  m.querySelector('.gl-body').scrollTop=sc; gLiveTick(); }
function gLiveTick(){ const L=G_().live; if(!L) return; const c=document.getElementById('gl-clock'); if (c) c.textContent=gFmt((Date.now()-L.t0)/1000);
  const r=document.getElementById('gl-rest'), left=(L.restEnd-Date.now())/1000; if (!r) return;
  if (left>0){ r.hidden=false; const rt=document.getElementById('gl-rtime'), rf=document.getElementById('gl-rfill'); if (rt) rt.textContent=gFmt(Math.ceil(left)); if (rf) rf.style.strokeDashoffset=String(100-Math.max(0,Math.min(100,left/(L.restLen||60)*100))); }
  else { if (!r.hidden && L.restEnd){ L.restEnd=0; try { navigator.vibrate && navigator.vibrate([120,80,120]); } catch(e){} toast('Rest done — next set'); } r.hidden=true; } }
function gRest(d, skip){ const L=G_().live; if(!L) return; if (skip) L.restEnd=0; else { L.restEnd=Math.max(Date.now(), L.restEnd)+d*1000; L.restLen=Math.max(L.restLen||60,(L.restEnd-Date.now())/1000); } window.native?.restAlarm?.(L.restEnd); gSaveLive(); gLiveTick(); }
function gRestEdit(x){ const cur=gRestFor(x); gSheet(`<span class="tag">Rest timer</span><h2 class="g-sh-t">${esc(GX[x].n)}</h2><div class="g-opts">${[30,45,60,75,90,120,150,180,240].map(s=>`<button class="${cur===s?'on':''}" onclick="G_().rest['${x}']=${s};gSheetClose();gSaveLive();gLiveRender()">${gFmt(s)}</button>`).join('')}</div>`); }
function gAdj(i,j,f,dir){ const L=G_().live, z=L.ex[i].sets[j], X=GX[L.ex[i].x]; if (f==='w'){ const step=gU()==='kg'?2.5*2.2046:(X.inc||5); z.w=Math.max(0, Math.round((z.w+dir*step)*10)/10); } else z.r=Math.max(0, z.r+dir*(X.k==='t'||X.k==='stretch'?5:1));
  for (let k=j+1;k<L.ex[i].sets.length;k++){ const q=L.ex[i].sets[k]; if (!q.ok && q.t===z.t) q[f]=z[f]; } gSaveLive(); gLiveRender(); }
function gIn(i,j,f,v){ const L=G_().live, z=L.ex[i].sets[j]; z[f]= f==='w' ? Math.max(0,gFromU(v)) : Math.max(0,parseInt(v)||0); for (let k=j+1;k<L.ex[i].sets.length;k++){ const q=L.ex[i].sets[k]; if (!q.ok && q.t===z.t) q[f]=z[f]; } gSaveLive(); }
function gTick1(i,j){ const L=G_().live, e=L.ex[i], z=e.sets[j]; const wasBest=GX[e.x]?.base?gBest(e.x).e:0; z.ok=!z.ok; let pop=null;
  if (z.ok){ const d=glDmg(e.x,z), crit=wasBest && GX[e.x].base && z.t!=='w' && g1rm(z.w,z.r)>wasBest+.01; if (d||crit) pop=[crit?`CRIT! ${Math.round(gShowW(d)).toLocaleString()}`:`−${Math.round(gShowW(d)).toLocaleString()}`, crit]; try { window.native?.haptic?.(); } catch(_){} }
  if (z.ok){ const nextInGrp=e.grp && L.ex[i+1]?.grp===e.grp; const rest=GX[e.x].k==='cardio'?0:z.t==='w'?45:gRestFor(e.x); if (!nextInGrp && rest){ L.restEnd=Date.now()+rest*1000; L.restLen=rest; } else L.restEnd=0;
    const ex=e.grp?L.ex.filter(q=>q.grp===e.grp):[e]; if (ex.every(q=>q.sets.every(s=>s.ok)) && gLift(e.x) && e.rir==null) setTimeout(()=>gRirAsk(e.grp?L.ex.indexOf(ex[ex.length-1]):i),350); }
  window.native?.restAlarm?.(G_().live&&G_().live.restEnd); gSaveLive(); gLiveRender(); if (pop) glPop(pop[0],pop[1]); }
function gRirAsk(i){ const e=G_().live.ex[i]; if(!e) return; gSheet(`<span class="tag">${esc(GX[e.x].n)}</span><h2 class="g-sh-t">How many more reps did you have left?</h2><div class="help keep">On your hardest set. It tunes your next workout.</div>
  <div class="g-rir">${[[0,'0','Failure'],[1,'1','Near failure'],[2,'2','Challenging'],[3,'3','Moderate'],[4,'4+','Easy']].map(([v,l,s])=>`<button class="${e.rir===v?'on':''}" onclick="G_().live.ex[${i}].rir=${v};gSheetClose();gSaveLive();gLiveRender()"><b>${l}</b><small>${s}</small></button>`).join('')}</div>`); }
function gWarmAdd(i){ const e=G_().live.ex[i], w=(e.sets.find(z=>z.t!=='w')||e.sets[0]).w; e.sets.unshift({w:gRound(e.x,w*.5), r:8, t:'w', ok:false}); gSheetClose(); gSaveLive(); gLiveRender(); }
function gNote(x){ gSheet(`<span class="tag">Notes</span><h2 class="g-sh-t">${esc(GX[x].n)}</h2><textarea class="inp" id="g-note" placeholder="seat height 4, grip width…" style="min-height:110px">${esc(G_().notes[x]||'')}</textarea><button class="btn" style="margin-top:8px" onclick="G_().notes['${x}']=document.getElementById('g-note').value.trim();gSheetClose();gSaveLive();gLiveRender()">Save</button>`); }
function gPlates(i){ const e=G_().live.ex[i], z=e.sets.find(q=>!q.ok)||e.sets[e.sets.length-1], kg=gU()==='kg', bar=kg?20:45, target=gShowW(z.w), P=kg?[25,20,15,10,5,2.5,1.25]:[45,35,25,10,5,2.5];
  let side=(target-bar)/2; const out=[]; for (const p of P){ while (side>=p-1e-6){ out.push(p); side-=p; } }
  gSheet(`<span class="tag">Plate calculator</span><h2 class="g-sh-t">${target} ${gU()}</h2><div class="help keep note">${bar} ${gU()} bar · each side:</div>
    <div class="g-plates">${target<=bar?'<span class="sub">Just the bar</span>':out.map(p=>`<i style="--h:${30+p/P[0]*50}px">${p}</i>`).join('')}</div>${side>0.01?`<div class="help keep note">${Math.round(side*100)/100} ${gU()} per side left over — round to the nearest plate.</div>`:''}`); }
function gSetAdd(i){ const s=G_().live.ex[i].sets, l=[...s].reverse().find(z=>z.t!=='w')||s[s.length-1]||{w:0,r:10}; s.push({w:l.w, r:l.r, t:'n', ok:false}); gSaveLive(); gLiveRender(); }
function gSetDel(i){ const s=G_().live.ex[i].sets; const k=s.map(z=>z.ok).lastIndexOf(false); s.splice(k>=0?k:s.length-1,1); gSaveLive(); gLiveRender(); }
function gRemove(i){ G_().live.ex.splice(i,1); gSheetClose(); gSaveLive(); gLiveRender(); }
function gDiscardAsk(){ gSheet(`<h2 class="g-sh-t">Discard this workout?</h2><div class="help keep">Nothing gets logged. You can still restore it from Log → Recently deleted.</div><div class="row" style="gap:8px;margin-top:12px"><button class="btn danger" onclick="gSheetClose();(G_().trash ||= []).push({...G_().live,discarded:1});G_().live=null;commit({skipXp:true});gLiveClose()">Discard</button><button class="btn ghost" onclick="gSheetClose()">Keep going</button></div>`); }
function gFinishAsk(){ const L=G_().live, n=L.ex.reduce((a,e)=>a+e.sets.filter(z=>z.ok).length,0); if (!n) return gSheet(`<h2 class="g-sh-t">No sets ticked yet</h2><div class="help">Tap the box on each set you finish.</div>`);
  const left=L.ex.reduce((a,e)=>a+e.sets.filter(z=>!z.ok).length,0); if (left) return gSheet(`<h2 class="g-sh-t">Finish with ${left} set${left===1?'':'s'} left?</h2><div class="row" style="gap:8px;margin-top:12px"><button class="btn" onclick="gSheetClose();gFinish()">Finish</button><button class="btn ghost" onclick="gSheetClose()">Keep going</button></div>`);
  gFinish(); }
function gFinish(){ const g=G_(), L=g.live; if(!L) return; const x0=computeXP(); const prs=[];
  for (const e of L.ex){ const X=GX[e.x], ok=e.sets.filter(z=>z.ok&&z.t!=='w'); if (!ok.length||!gLift(e.x)) continue; const b=gBest(e.x), top=Math.max(...ok.map(z=>X.base?g1rm(z.w,z.r):z.r)); if ((b.e||b.r) && top>(X.base?b.e:b.r)+.01) prs.push(e.x); }
  const s={id:L.id, d:L.d, t0:L.t0, t1:Date.now(), name:L.name, mode:L.mode, ex:L.ex.map(e=>({x:e.x, rir:e.rir, max:e.max, grp:e.grp, sets:e.sets.filter(z=>z.ok).map(z=>({w:z.w,r:z.r,t:z.t,ok:true}))})).filter(e=>e.sets.length), prs};
  g.sessions.push(s); g.live=null; g.plan=null; sprPlay('flex'); const sp=GSPLIT[g.setup.split]; if (sp&&sp.days.length>1&&sp.days.includes(L.mode)) g.splitIdx=(sp.days.indexOf(L.mode)+1)%sp.days.length;
  const d=ensureDay(L.d); d.habits ||= {}; d.habits.gym=true;
  commit({skipXp:true}); const gain=computeXP()-x0; confetti();
  const mins=Math.round((s.t1-s.t0)/6e4);
  document.getElementById('g-live')?.remove(); document.body.classList.remove('g-noscroll'); clearInterval(gTick); render();
  gSheet(`<div class="g-done"><div class="g-done-ic">💪</div><h2 class="g-sh-t" style="margin:0">Workout complete</h2><div class="sub">${esc(s.name)}</div><div class="g-stats"><div><b class="num">${mins}</b><span>min</span></div><div><b class="num">${Math.round(gShowW(gVol(s))).toLocaleString()}</b><span>${gU()} lifted</span></div><div><b class="num">${gCal(s)}</b><span>calories</span></div></div>
    ${prs.length?`<div class="g-best">🏆 New record${prs.length>1?'s':''}: ${prs.map(x=>esc(GX[x].n)).join(', ')}</div>`:''}<div class="g-xp">+${gain} XP · Gym habit ticked · ${gWeekCount()}/${g.setup.days} this week</div>${aLoot(s)}
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn" style="flex:1;justify-content:center" onclick="gSheetClose()">Done</button><button class="btn ghost" onclick="gShare('${s.id}')">↗ Share</button></div></div>`); }
function gDelSession(id){ const g=G_(), s=g.sessions.find(x=>x.id===id); if(!s) return; g.trash.push({...s, deletedAt:TODAY}); g.sessions=g.sessions.filter(x=>x.id!==id); gLogOpen=null; commit({skipXp:true}); toast('Deleted · restore below'); }
function gRestore(id){ const g=G_(), s=g.trash.find(x=>x.id===id); if(!s) return; const {deletedAt,discarded,restEnd,restLen,...y}=s; if (discarded){ y.t1=y.t1||Date.now(); y.ex=y.ex.map(e=>({...e, sets:e.sets.filter(z=>z.ok)})).filter(e=>e.sets.length); y.prs=[]; } g.sessions.push(y); g.trash=g.trash.filter(x=>x.id!==id); commit({skipXp:true}); toast('Restored'); }


