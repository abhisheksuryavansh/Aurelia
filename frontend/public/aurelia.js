const SESSION='aurelia2027.session', USER='aurelia2027.u.', FIRST='2027-01-01', LAST='2027-12-31', APK_URL='https://expo.dev/artifacts/eas/vnB07UAPF0IbDMyi4beNvtcBvqvv-W6Phdkq7nozuvA.apk';
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const CATS=['Wellness','Movement','Mind','Beauty','Career','Wealth','Home'];
const STARTERS=[['Morning meditation','Mind'],['Pilates or yoga','Movement'],['Two litres of water','Wellness'],['Evening skincare','Beauty'],['Read ten pages','Mind'],['Gratitude journal','Mind']];
const LINES=["Keep the promises you make to yourself.", "Small habits make a great life.", "Make today beautiful.", "Give time to yourself.", "Start small and stay steady.", "Your effort today is your gift for tomorrow.", "You do not need to be perfect to begin.", "One finished task can change your mood.", "Be proud of how far you have come.", "Your dreams deserve your time.", "A calm mind does great work.", "Choose progress over excuses.", "Today is a fresh page.", "Strong habits are built quietly.", "You are stronger than your doubts.", "Do it for the person you want to become.", "Every small step counts.", "Your time is precious.", "Consistency is your superpower.", "Good things grow with daily care.", "Courage can be quiet.", "You can begin again at any moment.", "Focus on what you can do now.", "Your health is your true wealth.", "Action makes worry smaller.", "Be gentle with yourself and serious about your goals.", "A little better is still better.", "You are worth the effort.", "Great years are made of simple days.", "Let your actions speak.", "The first step is often the hardest.", "Trust your own pace.", "Discipline gives you freedom.", "Shine without comparing.", "What you repeat, you become.", "Make room for what matters.", "Rest is part of the journey.", "Your future is shaped this morning.", "Finish one thing with full attention.", "Kindness to yourself is strength.", "Hard days can still be useful days.", "Dream big and act simply.", "You have handled difficult days before.", "Let patience work with you.", "Your best is enough for today.", "Turn wishes into daily actions.", "A happy heart starts with gratitude.", "Learn something and grow a little.", "Protect your energy.", "Show up, even softly.", "You are writing your own story.", "Confidence grows when you keep going.", "Beauty lives in a life well cared for."],ENDS=["Start with one task.", "You can do this.", "Today is your chance.", "Take the next step.", "Enjoy the journey.", "Make yourself proud.", "Your moment is now."];
const thought=d=>{const n=Math.round((Date.parse(d)-Date.parse('2027-01-01'))/864e5)+371*5;return LINES[n%53]+' '+ENDS[n%7]};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const day=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const add=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)};
const nice=s=>{const d=day(s);return WD[d.getDay()]+', '+d.getDate()+' '+MON[d.getMonth()]};
const clamp=s=>s<FIRST?FIRST:s>LAST?LAST:s;
const isDate=s=>/^\d{4}-\d\d-\d\d$/.test(s);
let demo=false, saveFailed=false;
const blank=()=>({name:'',photo:'',tasks:[],marks:{},notes:{}});
const isTime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const isPhoto=s=>typeof s==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s);
const partOf=time=>time>='06:00'&&time<'18:00'?'Day':'Night';
function clean(o){
  if(!o||!Array.isArray(o.tasks)||typeof o.marks!=='object'||!o.marks)return null;
  const tasks=o.tasks.filter(t=>t&&/^[a-z0-9]+$/.test(t.id)&&typeof t.name==='string'&&isDate(t.start)).map(t=>({id:t.id,name:t.name.slice(0,80),cat:CATS.includes(t.cat)?t.cat:CATS[0],start:t.start,end:isDate(t.end)?t.end:LAST,repeat:['once','daily','days'].includes(t.repeat)?t.repeat:'daily',days:Array.isArray(t.days)?t.days.filter(n=>n>=0&&n<7):[],time:isTime(t.time)?t.time:'',part:t.part==='Night'?'Night':'Day'}));
  return{name:String(o.name||'').slice(0,30),photo:isPhoto(o.photo)?o.photo:'',tasks,marks:o.marks,notes:o.notes&&typeof o.notes==='object'?o.notes:{}};
}
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v);return true}catch(e){return false}};
const SUN_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const MOON_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
const getTheme=()=>get('aurelia.theme')==='bright'?'bright':'dark';
const applyTheme=t=>{document.documentElement.dataset.theme=t;put('aurelia.theme',t)};
applyTheme(getTheme());
const parse=v=>{try{return clean(JSON.parse(v))}catch(e){return null}};
const legacyPhone=get(SESSION)||'';
const localAccountData=legacyPhone&&parse(get(USER+legacyPhone));
const oldBackup=parse(get('aurelia2027.v1'));
let legacyData=localAccountData||oldBackup||blank(),hasLegacyData=!!(localAccountData||oldBackup);
let user='',saveTimer=null,saveQueue=Promise.resolve(),saveVersion=0,authMode='register';
let S=blank();
async function persist(snapshot,version,owner){
  try{
    const response=await fetch('/api/data',{method:'PUT',headers:{'Content-Type':'application/json'},body:snapshot});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Your changes could not be saved.');
    if(version===saveVersion&&owner===user)saveFailed=false;
  }catch(error){
    if(version===saveVersion&&owner===user){saveFailed=true;console.error('Aurelia data save failed:',error);render()}
  }
}
function queueSave(){
  const owner=user,version=saveVersion,snapshot=JSON.stringify({data:S});
  saveQueue=saveQueue.then(()=>persist(snapshot,version,owner));
  return saveQueue;
}
function save(){
  if(demo||!user)return true;
  saveFailed=false;saveVersion++;clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>{saveTimer=null;queueSave()},500);
  return true;
}
function flushSave(){
  if(saveTimer){clearTimeout(saveTimer);saveTimer=null;return queueSave()}
  return saveQueue;
}
const today=()=>demo?'2027-03-18':iso(new Date());
const upto=()=>today()>LAST?LAST:today();
let sel=clamp(today()),tab='today',month=day(sel).getMonth();
const mark=(d,t)=>(S.marks[d]||{})[t.id]||0;
const sched=(t,d)=>d>=t.start&&d<=t.end&&(t.repeat==='once'?d===t.start:t.repeat==='daily'?true:t.days.includes(day(d).getDay()));
function range(a,b,only){let total=0,y=0,n=0;for(let d=a;d<=b;d=add(d,1))(only?[only]:S.tasks).forEach(t=>{if(sched(t,d)){total++;const m=mark(d,t);if(m===1)y++;if(m===-1)n++}});return{total,y,n,pct:total?Math.round(y*100/total):0}}
const score=d=>range(d,d);
function streak(only){let best=0,run=0;for(let d=FIRST;d<=upto();d=add(d,1)){const s=range(d,d,only);if(!s.total)continue;if(s.y===s.total){run++;best=Math.max(best,run)}else if(d!==today())run=0}return{cur:run,best}}
const rep=t=>t.repeat==='once'?'One time':t.repeat==='daily'?'Every day':t.days.map(i=>WD[i].slice(0,3)).join(', ');

const weekStart=d=>add(d,-((day(d).getDay()+6)%7));
const till=d=>d<upto()?d:upto();
function periods(d){const m=d.slice(0,7),last=new Date(2027,+d.slice(5,7),0).getDate();
  return[['Day',d,d],['Week',weekStart(d)<FIRST?FIRST:weekStart(d),till(clamp(add(weekStart(d),6)))],['Month',m+'-01',till(m+'-'+pad(last))],['Year',FIRST,upto()]]}
function ratioCard(d){
  const part=(a,b,p)=>{let y=0,total=0;S.tasks.filter(t=>t.part===p).forEach(t=>{const r=range(a,b,t);y+=r.y;total+=r.total});return total?`${y}/${total} · ${Math.round(y*100/total)}%`:'–'};
  return `<div class="card"><div class="eyebrow">Your score</div><h3>Day, night, week, month, year</h3><div class="scroll"><table style="text-align:right"><tr><th style="text-align:left">Period</th><th>All tasks</th><th>Day ☀</th><th>Night ☾</th></tr>${periods(d).map(([l,a,b])=>{const r=range(a,b);return`<tr><td style="text-align:left">${l}</td><td style="color:var(--gold)">${r.total?`${r.y}/${r.total} · ${r.pct}%`:'–'}</td><td>${part(a,b,'Day')}</td><td>${part(a,b,'Night')}</td></tr>`}).join('')}</table></div></div>`;
}
function ring(y,total,label){
  const p=total?y/total:0,C=2*Math.PI*60;let ticks='';for(let i=0;i<60;i++)ticks+=`<path d="M75 3v${i%5?3:6}" stroke="var(--gold)" stroke-opacity="${i/60<p?.95:.28}" stroke-width="${i%5?1.2:1.7}" stroke-linecap="round" transform="rotate(${i*6} 75 75)"/>`;
  return `<svg viewBox="0 0 150 150" role="img" aria-label="${y} of ${total} completed"><defs><linearGradient id="limeArc" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="var(--gold-bright)"/><stop offset="55%" stop-color="var(--gold)"/><stop offset="100%" stop-color="var(--gold2)"/></linearGradient></defs>${ticks}<circle cx="75" cy="75" r="60" fill="none" stroke="var(--ring-track)" stroke-width="3.2"/><circle cx="75" cy="75" r="60" fill="none" stroke="url(#limeArc)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90 75 75)"/><text x="75" y="82" text-anchor="middle" fill="var(--ivory)" font-size="34" font-family="Cormorant Garamond,serif">${Math.round(p*100)}%</text><text x="75" y="102" text-anchor="middle" fill="var(--mute)" font-size="8" letter-spacing="2.8">${label}</text></svg>`;
}
const kpis=a=>`<div class="kpis">${a.map(([v,l])=>`<div><b class="num">${v}</b><span>${l}</span></div>`).join('')}</div>`;
function todayView(){
  const s=score(sel),future=sel>today(),locked=sel!==today(),left=Math.ceil((day(FIRST)-day(today()))/864e5),h0=new Date().getHours();
  const hello=h0<12?'Good morning':h0<17?'Good afternoon':'Good evening';
  const title=!s.total?'Plan your day':s.y===s.total?'Perfect day!':s.y?`${s.total-s.y} left today`:'Start your day';
  const sub=s.total?`${s.y} of ${s.total} done`:'Add a habit below';
  let h=`<div class="hero-outer"><section class="hero bg-img bg-hero"><div class="txt"><div class="eyebrow">${hello}${S.name?', '+esc(S.name):''}</div><h1>${title}</h1><p class="hero-sub">${sub}</p></div>${ring(s.y,s.total,'COMPLETE')}</section></div>`;
  if(demo)h+=`<div class="note">Viewing preview mode (18 Mar 2027). Nothing here is saved. <button class="link" data-a="demo">Exit preview</button></div>`;
  else if(left>0)h+=`<div class="note"><b>${left} days</b> until your 2027 begins. Add your tasks now. <button class="link" data-a="demo">See a preview</button></div>`;
  if(saveFailed)h+=`<div class="note" role="alert">Your latest changes could not be saved to your account. Check your connection before leaving this page.</div>`;
  h+=kpis(periods(sel).map(([l,a,b])=>{const r=range(a,b);return[r.total?r.pct+'%':'–',l]}));
  h+=`<div class="strip"><button class="arrow" data-a="prev" aria-label="Previous day">‹</button><div><h2>${nice(sel)}</h2><input type="date" id="pick" min="${FIRST}" max="${LAST}" value="${sel}" aria-label="Choose a date"></div><button class="arrow" data-a="next" aria-label="Next day">›</button></div>`;
  const list=S.tasks.filter(t=>sched(t,sel)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
  if(!list.length){h+=`<div class="card" style="text-align:center"><h3>No tasks yet</h3><p class="mute">Add your own, or pick one of these.</p><div class="starters">${STARTERS.map(([n],i)=>S.tasks.some(t=>t.name===n)?'':`<button class="pill" data-a="starter" data-i="${i}">+ ${n}</button>`).join('')}</div></div>`}
  list.forEach(t=>{const m=mark(sel,t);h+=`<div class="card task ${m===1?'done':m===-1?'miss':''}"><span class="seal" aria-hidden="true">${t.cat[0]}</span><button class="nm" data-a="edit" data-id="${t.id}"><b>${esc(t.name)}</b><small>${t.time?'⏰ '+clock(t.time)+' · ':''}${t.cat}</small></button><button class="mk y ${m===1?'on':''}" data-a="y" data-id="${t.id}" ${locked?'disabled':''} aria-label="Done" aria-pressed="${m===1}">✓</button><button class="mk n ${m===-1?'on':''}" data-a="n" data-id="${t.id}" ${locked?'disabled':''} aria-label="Missed" aria-pressed="${m===-1}">✕</button></div>`});
  if(locked&&list.length)h+=`<p class="mute" style="margin-top:10px;text-align:center">${future?'You can mark this day once it arrives.':'Past days are locked — tasks can only be modified on the same day.'}</p>`;
  h+=`<button class="cta" data-a="new">Add a new task</button><div class="card"><div class="eyebrow">My note</div><h3>Write about your day</h3><textarea id="memo" maxlength="600" aria-label="Note for this day" placeholder="What went well today?">${esc(S.notes[sel]||'')}</textarea></div><div class="card" style="text-align:center"><div class="eyebrow">Android App</div><h3>Aurelia on your phone</h3><p class="mute">Install the Android app for quick daily tracking and reminders.</p><a class="cta" href="${APK_URL}" target="_blank" rel="noopener noreferrer" download="Aurelia-2027.apk" style="text-decoration:none">Download My App</a></div>`;
  return h;
}
const monthHead=()=>`<div class="strip"><button class="arrow" data-a="mprev" aria-label="Previous month">‹</button><h2>${MON[month]} 2027</h2><button class="arrow" data-a="mnext" aria-label="Next month">›</button></div>`;
function journalView(){
  const n=new Date(2027,month+1,0).getDate(),ds=Array.from({length:n},(_,i)=>`2027-${pad(month+1)}-${pad(i+1)}`),list=S.tasks.filter(t=>ds.some(d=>sched(t,d)));
  if(!list.length)return monthHead()+`<div class="card" style="text-align:center"><h3>Nothing planned this month</h3></div><button class="cta" data-a="new">Add a new task</button>`;
  const end=ds[n-1]<upto()?ds[n-1]:upto();
  let h=monthHead()+`<div class="card bg-img bg-tasks"><div class="eyebrow">Habit chart</div><h3>The month at a glance</h3><p class="mute">Tap a circle: done, missed, clear.</p><div class="scroll"><table><tr><th class="l">Task</th>${ds.map((d,i)=>`<th>${i+1}</th>`).join('')}<th>%</th></tr>`;
  list.forEach(t=>{const r=range(ds[0],end,t);h+=`<tr><td class="l">${esc(t.name)}</td>`+ds.map(d=>{if(!sched(t,d))return'<td><button class="off" disabled></button></td>';const m=mark(d,t);return`<td><button class="${m===1?'y':m===-1?'n':''}" data-a="cell" data-id="${t.id}" data-d="${d}" aria-label="${esc(t.name)}, ${d}" ${d!==today()?'disabled':''}>${m===1?'✓':m===-1?'✕':''}</button></td>`}).join('')+`<td>${r.total?r.pct+'%':'–'}</td></tr>`});
  return h+`</table></div></div><button class="cta" data-a="new">Add a new task</button>`;
}
function yearView(){
  const isBright=getTheme()==='bright';
  let h=`<div class="card bg-img bg-year"><div class="eyebrow">The year</div><h3>Your 2027</h3><p class="mute">The brighter the gold, the more you completed. Red marks a missed day. Tap any date to open it.</p></div><div class="months">`;
  for(let m=0;m<12;m++){const first=new Date(2027,m,1).getDay(),n=new Date(2027,m+1,0).getDate();
    h+=`<div class="card month-card m-${m}"><h3>${MON[m]}</h3><div class="cal">${WD.map(w=>`<i>${w[0]}</i>`).join('')}${'<i></i>'.repeat(first)}`;
    for(let i=1;i<=n;i++){const d=`2027-${pad(m+1)}-${pad(i)}`,s=score(d),r=s.total?s.y/s.total:0;const bg=r?(isBright?`background:rgba(93,120,0,${.24+r*.76});color:${r>.45?'#ffffff':'#141908'}`:`background:rgba(217,244,74,${.25+r*.75});color:${r>.4?'#0d0f08':'#f5f7ee'}`):s.n?'background:var(--no);color:#ffffff':'';h+=`<button data-a="go" data-d="${d}" aria-label="${nice(d)}" class="${d===today()?'now':''}" style="${bg}">${i}</button>`}
    h+='</div></div>'}
  return h+'</div>';
}
function bars(items){ // [label, pct]
  const w=360,step=w/items.length;
  return `<svg class="chart" viewBox="0 0 ${w} 170">${items.map(([l,p],i)=>{const x=i*step+step*.22,bw=step*.56,bh=p==null?0:p*1.2;return`<rect x="${x}" y="20" width="${bw}" height="120" fill="var(--bar-bg)" rx="2"/><rect x="${x}" y="${140-bh}" width="${bw}" height="${bh}" fill="var(--gold)" rx="2"><title>${l}: ${p==null?'no data':p+'%'}</title></rect><text x="${x+bw/2}" y="14" text-anchor="middle">${p==null?'':p}</text><text x="${x+bw/2}" y="160" text-anchor="middle">${l}</text>`}).join('')}</svg>`;
}
function trend(){
  const pts=[];for(let i=29;i>=0;i--){const d=add(upto(),-i);if(d<FIRST)continue;const s=score(d);if(s.total)pts.push([d,s.y*100/s.total])}
  if(pts.length<2)return'<p class="mute">Your trend line appears after two days of tasks.</p>';
  const xy=pts.map((p,i)=>[34+i*(318/(pts.length-1)),130-p[1]*1.15]),line=xy.map(p=>p.join(',')).join(' ');
  return `<svg class="chart" viewBox="0 0 360 158">${[0,50,100].map(v=>`<path d="M34 ${130-v*1.15}H352" stroke="var(--line)"/><text x="0" y="${134-v*1.15}">${v}%</text>`).join('')}<polygon points="34,130 ${line} 352,130" fill="var(--trend-fill)"/><polyline points="${line}" fill="none" stroke="var(--gold-bright)" stroke-width="2.2"/><text x="34" y="152">${pts[0][0].slice(8)} ${MON[day(pts[0][0]).getMonth()].slice(0,3)}</text><text x="352" y="152" text-anchor="end">${pts.at(-1)[0].slice(8)} ${MON[day(pts.at(-1)[0]).getMonth()].slice(0,3)}</text></svg>`;
}
function insightsView(){
  const end=upto(),a=range(FIRST,end),st=streak(),open=a.total-a.y-a.n;
  let perfect=0;const wk=Array.from({length:7},()=>[0,0]);
  for(let d=FIRST;d<=end;d=add(d,1)){const s=score(d);if(s.total&&s.y===s.total)perfect++;const w=wk[day(d).getDay()];w[0]+=s.y;w[1]+=s.total}
  let off=0;const C=2*Math.PI*50;
  const arcs=[[a.y,'var(--gold)'],[a.n,'var(--no)'],[open,'var(--unmarked)']].map(([v,c])=>{const len=a.total?C*v/a.total:0,s=`<circle cx="70" cy="70" r="50" fill="none" stroke="${c}" stroke-width="18" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;off+=len;return s}).join('');
  let h=`<div class="hero-outer"><section class="hero bg-img bg-report"><div class="txt"><div class="eyebrow">Report</div><h1>Your progress</h1><p class="q">See how far you have come.</p></div>${ring(a.y,a.total,'YEAR RATIO')}</section></div>`;
  h+=kpis([[st.cur,'Streak'],[st.best,'Best'],[perfect,'Perfect'],[a.total,'Planned']]);
  h+=`<div class="split-kpis">${periods(upto()).filter(([l])=>l!=='Day').map(([l,from,to])=>{const r=range(from,to);return`<div class="card-split"><div class="eyebrow">${l}</div><b class="num">${r.total?r.pct+'%':'–'}</b><span class="mute">${r.total?`${r.y}/${r.total} done`:'No tasks'}</span></div>`}).join('')}</div>`;
  h+=`<div class="two"><div class="card bg-img bg-tasks"><h3>Done and missed</h3><div class="donut"><svg viewBox="0 0 140 140" role="img" aria-label="Completion split"><circle cx="70" cy="70" r="50" fill="none" stroke="var(--ring-track)" stroke-width="18"/>${arcs}</svg><div class="key"><p><i style="background:var(--gold)"></i>Done ${a.y}</p><p><i style="background:var(--no)"></i>Missed ${a.n}</p><p><i style="background:var(--unmarked)"></i>Unmarked ${open}</p></div></div></div>`;
  h+=`<div class="card"><h3>Last 30 days</h3>${trend()}</div>`;
  h+=`<div class="card"><h3>Month by month (%)</h3>${bars(MON.map((m,i)=>{const s=`2027-${pad(i+1)}-01`,e=iso(new Date(2027,i+1,0,12)),r=s>end?null:range(s,e<end?e:end);return[m.slice(0,3),r&&r.total?r.pct:null]}))}</div>`;
  h+=`<div class="card"><h3>Your best weekdays (%)</h3>${bars(wk.map((w,i)=>[WD[i].slice(0,3),w[1]?Math.round(w[0]*100/w[1]):null]))}</div></div>`;
  h+=ratioCard(upto());
  h+=`<div class="card"><h3>Each task</h3>${S.tasks.length?'':'<p class="mute">No tasks yet.</p>'}`;
  S.tasks.forEach(t=>{const r=range(FIRST,end,t),k=streak(t);h+=`<div class="row"><span>${esc(t.name)} <span class="mute">· streak ${k.cur}, best ${k.best}</span></span><span>${r.y}/${r.total} · ${r.pct}%</span></div><div class="bar"><i style="width:${r.pct}%"></i></div>`});
  return h+`</div>`;
}
const NAV_ICONS={
  today:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  journal:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="m4 6 1.2 1.2L7 5.2M4 12l1.2 1.2L7 11.2M4 18l1.2 1.2L7 17.2"/>',
  year:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 9h18M8 13h2M14 13h2M8 17h2M14 17h2"/>',
  insights:'<path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/>',
  timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6M12 2v3"/>'
};
const SIDE_ICONS={
  dl:'<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  support:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  alert:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'
};
function toastMsg(msg){
  $('.alert')?.remove();const a=document.createElement('div');a.className='alert';a.setAttribute('role','status');
  a.innerHTML=`<div>${esc(msg)}</div><button>OK</button>`;a.lastChild.onclick=()=>a.remove();document.body.append(a);
}
async function shareApp(okEl,errEl){
  const url=location.origin,msg='Track your daily rituals, habits, and 2027 goals with Aurelia 2027.';
  if(okEl)okEl.textContent='';if(errEl)errEl.textContent='';
  if(navigator.share){
    try{await navigator.share({title:'Aurelia 2027',text:msg,url});if(okEl)okEl.textContent='Thanks for sharing Aurelia 2027!';else toastMsg('Thanks for sharing Aurelia 2027!');return}
    catch(e){if(e&&e.name==='AbortError')return}
  }
  try{await navigator.clipboard.writeText(url);const m='App link copied! Share it with your friends.';if(okEl)okEl.textContent=m;else toastMsg(m)}
  catch(e){
    const ta=document.createElement('textarea');ta.value=url;ta.style.cssText='position:fixed;opacity:0';document.body.append(ta);ta.select();
    const copied=document.execCommand('copy');ta.remove();
    if(copied){const m='App link copied! Share it with your friends.';if(okEl)okEl.textContent=m;else toastMsg(m)}
    else if(errEl)errEl.textContent='Share this link: '+url;else toastMsg('Share this link: '+url);
  }
}
async function signOutUser(button,errEl){
  if(button)button.disabled=true;
  await flushSave();
  if(saveFailed&&!confirm('Some changes could not be saved. Sign out anyway?')){if(button)button.disabled=false;return}
  try{
    const response=await fetch('/api/auth/logout',{method:'POST'});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Sign-out failed.');
    user='';S=blank();shownOn='';saveVersion++;$('.alert')?.remove();close();render();
  }catch(error){
    const m=error.message||'Could not sign out. Please try again.';
    if(errEl)errEl.textContent=m;else toastMsg(m);
    if(button)button.disabled=false;
  }
}
function renderSide(){
  const sp=$('#side-panel'),sd=$('#side-dock');if(!sp||!sd)return;
  const cur=getTheme(),isBright=cur==='bright';
  const navItems=[['today','Home'],['journal','Tasks'],['year','Year'],['insights','Report'],['timer','Timer']];
  sp.innerHTML=`
    <button class="side-user" type="button" data-side="profile">
      ${avatar(S)}
      <span class="side-user-info"><b>${esc(S.name||(demo?'Preview':'Aurelia User'))}</b><small>${esc(demo?'Preview mode':user)}</small></span>
    </button>
    <div class="side-sec">Menu</div>
    <div class="side-nav">${navItems.map(([k,l])=>`<button type="button" data-tab="${k}" class="side-btn ${tab===k?'on':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${NAV_ICONS[k]}</svg><span>${l}</span></button>`).join('')}</div>
    <div class="side-sec">Theme</div>
    <div class="theme-seg" role="group" aria-label="Theme">
      <button type="button" data-set-theme="dark" class="${cur==='dark'?'on':''}">${MOON_SVG}<span>Dark</span></button>
      <button type="button" data-set-theme="bright" class="${cur==='bright'?'on':''}">${SUN_SVG}<span>Light</span></button>
    </div>
    <div class="side-sec">Options</div>
    <div class="side-opts">
      <a class="side-btn dl" href="${APK_URL}" target="_blank" rel="noopener noreferrer" download="Aurelia-2027.apk"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.dl}</svg><span>Download My App</span></a>
      <button type="button" class="side-btn" data-side="profile"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.user}</svg><span>Edit Profile</span></button>
      <button type="button" class="side-btn" data-side="share"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.share}</svg><span>Share with friends</span></button>
      <button type="button" class="side-btn" data-side="support"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.support}</svg><span>Customer Support</span></button>
      ${demo?'':`<button type="button" class="side-btn" data-side="alerts"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.alert}</svg><span>Turn on alerts</span></button>`}
      <button type="button" class="side-btn danger" data-side="${demo?'exit-demo':'signout'}"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.out}</svg><span>${demo?'Exit preview':'Sign out'}</span></button>
    </div>`;
  sd.innerHTML=`
    <a class="dock-btn" href="${APK_URL}" target="_blank" rel="noopener noreferrer" download="Aurelia-2027.apk" aria-label="Download My App" title="Download My App"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.dl}</svg></a>
    <button type="button" class="dock-btn" data-set-theme="${isBright?'dark':'bright'}" aria-label="Switch theme" title="${isBright?'Dark mode':'Light mode'}">${isBright?MOON_SVG:SUN_SVG}</button>
    <button type="button" class="dock-btn" data-side="share" aria-label="Share with friends" title="Share"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.share}</svg></button>
    <button type="button" class="dock-btn" data-side="support" aria-label="Customer Support" title="Support"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.support}</svg></button>
    ${demo?'':`<button type="button" class="dock-btn" data-side="alerts" aria-label="Turn on alerts" title="Alerts"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.alert}</svg></button>`}
    <button type="button" class="dock-btn danger" data-side="${demo?'exit-demo':'signout'}" aria-label="${demo?'Exit preview':'Sign out'}" title="${demo?'Exit preview':'Sign out'}"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.out}</svg></button>`;
}
function render(){
  const out=!user&&!demo;$('#gate').hidden=!out;$('#app').hidden=out;$('#nav').style.display=out?'none':'';
  document.body.classList.toggle('in-app',!out);
  if($('#side-panel'))$('#side-panel').hidden=out;
  if($('#side-dock'))$('#side-dock').hidden=out;
  if($('#ai-fab'))$('#ai-fab').hidden=out;
  if(out)return gate();
  $('#view').innerHTML={today:todayView,journal:journalView,timer:timerView,year:yearView,insights:insightsView}[tab]();
  if(tab==='timer')bindTimer();
  const th=tab==='journal'&&$('#view .scroll');
  if(th&&today().startsWith('2027-'+pad(month+1))){const c=th.querySelectorAll('th')[+today().slice(8)];th.scrollLeft=Math.max(0,c.offsetLeft-th.clientWidth+80)}
  $('#who').innerHTML=avatar(S);$('#who').setAttribute('aria-label',S.name||'Profile');$('#who').setAttribute('title',S.name||'Profile');
  renderSide();
  $('#nav').innerHTML=[['today','Home'],['journal','Tasks'],['year','Year'],['insights','Report'],['timer','Timer']].map(([k,l])=>`<button data-tab="${k}" class="${tab===k?'on':''}" aria-label="${l}" title="${l}"><svg viewBox="0 0 24 24" aria-hidden="true">${NAV_ICONS[k]}</svg></button>`).join('');
}
const T={mode:'stopwatch',swRun:false,swStart:0,swBase:0,laps:[],cdRun:false,cdEnd:0,cdTotal:25*60000,cdLeft:25*60000};
const swMs=()=>T.swRun?T.swBase+(Date.now()-T.swStart):T.swBase;
const cdMs=()=>T.cdRun?Math.max(0,T.cdEnd-Date.now()):T.cdLeft;
const fmtSw=ms=>{const t=Math.max(0,Math.floor(ms/10)),cs=t%100,s=Math.floor(t/100)%60,m=Math.floor(t/6000)%60,h=Math.floor(t/360000);return(h?pad(h)+':':'')+pad(m)+':'+pad(s)+'.'+pad(cs)};
const fmtCd=ms=>{const s=Math.ceil(Math.max(0,ms)/1000),sec=s%60,m=Math.floor(s/60)%60,h=Math.floor(s/3600);return(h?pad(h)+':':'')+pad(m)+':'+pad(sec)};
function chime(){
  try{
    const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
    const ctx=new Ctx();
    [0,0.22,0.44].forEach((delay,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.value=i===2?880:660;
      g.gain.setValueAtTime(0.001,ctx.currentTime+delay);
      g.gain.exponentialRampToValueAtTime(0.18,ctx.currentTime+delay+0.02);
      g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+delay+0.35);
      o.connect(g);g.connect(ctx.destination);o.start(ctx.currentTime+delay);o.stop(ctx.currentTime+delay+0.36);
    });
  }catch(e){}
}
function finishCountdown(){
  T.cdRun=false;T.cdLeft=0;chime();
  const text='Countdown finished!';
  $('.alert')?.remove();const a=document.createElement('div');a.className='alert';a.setAttribute('role','alert');
  a.innerHTML=`<div>⏰ ${text}</div><button>OK</button>`;a.lastChild.onclick=()=>a.remove();document.body.append(a);
  try{if(window.Notification&&Notification.permission==='granted'){navigator.serviceWorker?.getRegistration().then(reg=>reg?reg.showNotification('Aurelia',{body:text,icon:'icon.png'}):new Notification('Aurelia',{body:text}))}}catch(e){}
  if(tab==='timer')render();
}
function updateTimerDom(){
  if(T.cdRun&&cdMs()<=0)return finishCountdown();
  if(tab!=='timer')return;
  const d=$('#tm-disp');if(d)d.textContent=T.mode==='stopwatch'?fmtSw(swMs()):fmtCd(cdMs());
  const b=$('#tm-bar');if(b&&T.mode==='countdown'){const pct=T.cdTotal?Math.max(0,Math.min(100,cdMs()*100/T.cdTotal)):0;b.style.width=pct+'%'}
}
setInterval(()=>{if(T.swRun||T.cdRun)updateTimerDom()},50);
function timerView(){
  const isSw=T.mode==='stopwatch',isCd=T.mode==='countdown',ms=isSw?swMs():cdMs();
  const pct=T.cdTotal?Math.max(0,Math.min(100,ms*100/T.cdTotal)):0;
  const curMin=Math.floor(T.cdTotal/60000),curSec=Math.floor((T.cdTotal%60000)/1000);
  const stepKey='aurelia.steps.'+iso(new Date());
  const steps=Math.max(0,parseInt(get(stepKey)||'0',10)||0);
  const stepGoal=Math.max(100,parseInt(get('aurelia.steps.goal')||'10000',10)||10000);
  const stepPct=Math.min(100,Math.round((steps*100)/stepGoal));
  let h=`<section class="hero bg-img bg-timer"><div class="txt"><div class="eyebrow">Focus &amp; Flow</div><h1>Timer &amp; Steps</h1><p class="q">“Guard your minutes and the hours will take care of themselves.”</p></div></section>`;
  h+=`<div class="chips" style="justify-content:center;margin-top:16px"><button type="button" id="tm-sw" class="${isSw?'on':''}">Stopwatch</button><button type="button" id="tm-cd" class="${isCd?'on':''}">Countdown</button><button type="button" id="tm-st" class="${!isSw&&!isCd?'on':''}">Steps</button></div>`;
  if(isSw){
    h+=`<div class="card timer-face"><div class="eyebrow">Stopwatch</div><div class="timer-display" id="tm-disp">${fmtSw(ms)}</div>
    <div class="acts" style="justify-content:center"><button class="cta" id="sw-go" style="width:auto;min-width:140px;margin-top:0">${T.swRun?'Pause':'Start'}</button><button class="pill" id="sw-lap" ${!T.swRun&&!ms?'disabled':''}>Lap</button><button class="pill" id="sw-rst" ${!ms&&!T.laps.length?'disabled':''}>Reset</button></div></div>`;
    if(T.laps.length){
      h+=`<div class="card"><div class="eyebrow">Laps</div><div class="lap-list">${T.laps.map((l,i)=>`<div class="lap-row"><span>Lap ${T.laps.length-i}</span><span class="mute">+${fmtSw(l.split)}</span><span style="color:var(--gold)">${fmtSw(l.total)}</span></div>`).join('')}</div></div>`;
    }
  }else if(isCd){
    h+=`<div class="card timer-face"><div class="eyebrow">Countdown</div><div class="timer-display" id="tm-disp">${fmtCd(ms)}</div>
    <div class="bar" style="max-width:320px;margin:0 auto 16px"><i id="tm-bar" style="width:${pct}%"></i></div>
    <div class="chips" style="justify-content:center;margin-bottom:14px">${[5,10,15,25,45].map(m=>`<button type="button" class="cd-pre ${T.cdTotal===m*60000?'on':''}" data-min="${m}">${m} min</button>`).join('')}</div>
    <div class="timer-inputs"><div><label for="cd-m">Minutes</label><input type="number" id="cd-m" min="0" max="999" value="${curMin}" ${T.cdRun?'disabled':''}></div><div><label for="cd-s">Seconds</label><input type="number" id="cd-s" min="0" max="59" value="${curSec}" ${T.cdRun?'disabled':''}></div></div>
    <div class="acts" style="justify-content:center;margin-top:16px"><button class="cta" id="cd-go" style="width:auto;min-width:140px;margin-top:0">${T.cdRun?'Pause':'Start'}</button><button class="pill" id="cd-rst">Reset</button></div></div>`;
  }else{
    h+=`<div class="card timer-face"><div class="eyebrow">Daily Step Counter</div>
    <div class="step-row"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.5 3.5C6.8 3.5 5.5 5.2 5.5 7.4c0 1.9.9 3.6 2.2 3.9 1.4.3 2.7-1.1 2.7-3.4 0-2.3-.7-4.4-1.9-4.4ZM7.8 13.2c-1.2 0-2.1.8-2.1 2 0 1.3.9 2.3 2.1 2.3s2.1-1 2.1-2.3c0-1.2-.9-2-2.1-2ZM15.5 6.5c-1.2 0-1.9 2.1-1.9 4.4 0 2.3 1.3 3.7 2.7 3.4 1.3-.3 2.2-2 2.2-3.9 0-2.2-1.3-3.9-3-3.9ZM16.2 16.2c-1.2 0-2.1.8-2.1 2 0 1.3.9 2.3 2.1 2.3s2.1-1 2.1-2.3c0-1.2-.9-2-2.1-2Z" fill="var(--gold-light)"/></svg><span class="timer-display" style="margin:0">${steps.toLocaleString()}</span></div>
    <p class="mute">${stepPct}% of ${stepGoal.toLocaleString()} steps goal</p>
    <div class="bar" style="max-width:340px;margin:12px auto 0"><i style="width:${Math.min(100,(steps*100)/stepGoal)}%"></i></div>
    <div class="step-stats"><div class="stat-box"><b class="num">${(steps*0.00076).toFixed(2)}</b><span>KM</span></div><div class="stat-box"><b class="num">${Math.round(steps*0.04)}</b><span>KCAL</span></div></div>
    <div class="acts" style="justify-content:center;margin-top:14px">${[500,1000,2500].map(n=>`<button type="button" class="pill st-add" data-add="${n}">+${n.toLocaleString()}</button>`).join('')}</div>
    <div class="chips" style="justify-content:center;margin-top:14px">${[5000,8000,10000,12000].map(g=>`<button type="button" class="st-goal ${stepGoal===g?'on':''}" data-goal="${g}">${g/1000}k</button>`).join('')}</div>
    <div class="goal-input-row"><input type="number" id="st-goal-in" min="100" max="999999" value="${stepGoal}" placeholder="Custom goal (e.g. 7500)"><button type="button" class="pill" id="st-set-goal">Set Goal</button></div>
    <p class="mute" style="margin-top:12px">Tap +500 / +1,000 / +2,500 to log steps on web</p>
    <button type="button" class="pill" id="st-rst" style="margin-top:12px">Reset Today</button></div>`;
  }
  return h;
}
function bindTimer(){
  $('#tm-sw').onclick=()=>{T.mode='stopwatch';render()};
  $('#tm-cd').onclick=()=>{T.mode='countdown';render()};
  $('#tm-st').onclick=()=>{T.mode='steps';render()};
  if(T.mode==='stopwatch'){
    $('#sw-go').onclick=()=>{
      if(T.swRun){T.swBase=swMs();T.swRun=false}
      else{T.swStart=Date.now();T.swRun=true}
      render();
    };
    $('#sw-lap').onclick=()=>{
      const total=swMs();if(!total)return;
      const prev=T.laps[0]?T.laps[0].total:0;
      T.laps.unshift({total,split:total-prev});render();
    };
    $('#sw-rst').onclick=()=>{T.swRun=false;T.swBase=0;T.swStart=0;T.laps=[];render()};
  }else if(T.mode==='countdown'){
    const applyCustom=()=>{
      const m=Math.max(0,Math.min(999,parseInt($('#cd-m').value,10)||0));
      const s=Math.max(0,Math.min(59,parseInt($('#cd-s').value,10)||0));
      T.cdTotal=(m*60+s)*1000;T.cdLeft=T.cdTotal;updateTimerDom();
    };
    $('#cd-m').onchange=applyCustom;$('#cd-s').onchange=applyCustom;
    document.querySelectorAll('.cd-pre').forEach(b=>b.onclick=()=>{
      T.cdRun=false;T.cdTotal=(+b.dataset.min)*60000;T.cdLeft=T.cdTotal;render();
    });
    $('#cd-go').onclick=()=>{
      if(T.cdRun){T.cdLeft=cdMs();T.cdRun=false}
      else{
        if(!T.cdLeft){applyCustom();if(!T.cdLeft)return}
        T.cdEnd=Date.now()+T.cdLeft;T.cdRun=true;
      }
      render();
    };
    $('#cd-rst').onclick=()=>{T.cdRun=false;T.cdLeft=T.cdTotal;render()};
  }else{
    const stepKey='aurelia.steps.'+iso(new Date());
    document.querySelectorAll('.st-add').forEach(b=>b.onclick=()=>{
      const cur=Math.max(0,parseInt(get(stepKey)||'0',10)||0);
      put(stepKey,String(cur+(+b.dataset.add)));render();
    });
    document.querySelectorAll('.st-goal').forEach(b=>b.onclick=()=>{
      put('aurelia.steps.goal',b.dataset.goal);render();
    });
    $('#st-set-goal').onclick=()=>{
      const g=parseInt($('#st-goal-in').value,10);
      if(g>=100){put('aurelia.steps.goal',String(g));render()}
    };
    $('#st-rst').onclick=()=>{put(stepKey,'0');render()};
  }
}
function celebrate(){for(let i=0;i<70;i++){const p=document.createElement('i');p.className='fleck';p.style.cssText=`left:${Math.random()*100}vw;background:${['#eefc94','#d9f44a','#9db52a','#f5f7ee'][i%4]};animation-duration:${2+Math.random()*2}s;animation-delay:${Math.random()*.7}s`;document.body.append(p);setTimeout(()=>p.remove(),5000)}}
function setMark(d,id,v){
  if(d!==today())return;const b=score(d);S.marks[d]=S.marks[d]||{};if(v)S.marks[d][id]=v;else delete S.marks[d][id];
  save();const s=score(d);if(s.total&&s.y===s.total&&b.y<b.total)celebrate();render();
}
const close=()=>{const s=$('#sheet');if(s)s.classList.remove('ai-full');$('#veil').classList.remove('open')};
function openSheet(h,full){const s=$('#sheet');if(s)s.classList.toggle('ai-full',!!full);s.innerHTML=h;$('#veil').classList.add('open');const f=$('#sheet input');if(f)f.focus()}
const avatar=(o,big)=>`<span class="avatar ${big?'big':''}" aria-hidden="true"><i>${esc(((o?.name||'A').trim()[0]||'A').toUpperCase())}</i></span>`;
const hide=p=>'•••• '+p.slice(-4);
function gate(){
  if(authMode==='migrate')authMode='register';
  $('#gate').innerHTML=`<img src="/icon.png" alt="Aurelia logo" class="gate-logo"><div class="logo">AURELIA<small>THE HABIT TRACKER</small></div><h1>Welcome</h1><p class="mute">Your best year starts here.</p>
  <div class="acts" style="justify-content:center"><button class="pill ${authMode==='register'?'on':''}" type="button" data-auth-mode="register">Create account</button><button class="pill ${authMode==='login'?'on':''}" type="button" data-auth-mode="login">Sign in</button><button class="pill ${authMode==='reset'?'on':''}" type="button" data-auth-mode="reset">Reset password</button></div>
  <div class="card"><form id="login" novalidate>
  <label for="email">Email address</label><input type="email" id="email" maxlength="254" autocomplete="email" placeholder="you@example.com" required>
  ${authMode==='register'?`<label for="nm">Your name</label><input type="text" id="nm" maxlength="30" value="${esc(legacyData.name||'')}" autocomplete="name">`:''}
  <label for="pw">${authMode==='reset'?'New password':'Password'}</label><input type="password" id="pw" minlength="${authMode==='register'||authMode==='reset'?'8':'1'}" maxlength="72" autocomplete="${authMode==='register'||authMode==='reset'?'new-password':'current-password'}" required>
  ${authMode==='register'||authMode==='reset'?`<label for="otp">Email verification code (6 digits)</label><div class="phone"><input type="text" id="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="123456" style="width:auto;flex:1;min-width:120px;letter-spacing:0.18em;text-align:center"><button class="pill" type="button" id="send-otp" style="flex:none;white-space:nowrap">Send code</button></div><p class="mute" id="otp-msg" style="margin-top:6px"></p>`:''}
  ${authMode==='register'&&hasLegacyData?`<label class="import-option"><input type="checkbox" id="import-local-data"> Import existing data from this browser (${legacyData.tasks.length} tasks)</label>`:''}
  <div class="err" id="le" role="alert"></div><button class="cta" type="submit">${authMode==='register'?'Create account':authMode==='reset'?'Reset password':'Sign in'}</button></form>
  <p class="mute" style="margin-top:14px">Your app data is saved to your Aurelia account. Passwords are never stored as plain text.</p></div>
  <div class="acts" style="justify-content:center;margin-top:16px"><button class="pill" type="button" id="gate-support">Customer Support</button></div>
  <a class="cta" href="${APK_URL}" target="_blank" rel="noopener noreferrer" download="Aurelia-2027.apk" style="text-decoration:none;margin-top:14px">Download My App</a>`;
  $('#gate-support').onclick=supportSheet;
  $('#gate').querySelectorAll('[data-auth-mode]').forEach(button=>button.onclick=()=>{authMode=button.dataset.authMode;gate()});
  const sendOtpBtn=$('#send-otp');
  if(sendOtpBtn){
    sendOtpBtn.onclick=async()=>{
      const email=$('#email').value.trim().toLowerCase();
      $('#le').textContent='';$('#otp-msg').textContent='';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return $('#le').textContent='Please enter a valid email address first.';
      sendOtpBtn.disabled=true;
      try{
        const response=await fetch('/api/auth/otp/send',{
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({email,purpose:authMode==='reset'?'reset':'register'})
        });
        const result=await response.json();
        if(!response.ok){sendOtpBtn.disabled=false;$('#le').textContent=result.error||'Could not send verification code.';return}
        $('#otp-msg').textContent='Verification code sent. Check your inbox (valid for 10 minutes).';
        setTimeout(()=>{if(sendOtpBtn)sendOtpBtn.disabled=false}, (result.cooldownSeconds||60)*1000);
      }catch(error){
        sendOtpBtn.disabled=false;$('#le').textContent='Could not reach Aurelia. Check your connection and try again.';
      }
    };
  }
  $('#login').onsubmit=async e=>{
    e.preventDefault();
    const email=$('#email').value.trim().toLowerCase(),name=authMode==='register'?$('#nm').value.trim():'',password=$('#pw').value,otpCode=$('#otp')?$('#otp').value.trim():'';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return $('#le').textContent='Please enter a valid email address.';
    if(authMode==='register'&&!name)return $('#le').textContent='Please enter your name.';
    if(((authMode==='register'||authMode==='reset')&&password.length<8)||!password||new TextEncoder().encode(password).length>72)return $('#le').textContent='Your password must be between 8 and 72 bytes.';
    if(authMode==='reset'&&!/^\d{6}$/.test(otpCode))return $('#le').textContent='Please enter the 6-digit verification code.';
    const includeLegacy=authMode==='register'&&hasLegacyData&&$('#import-local-data').checked;
    const data=includeLegacy?{...legacyData,name}:blank();
    const button=$('#login button[type="submit"]');button.disabled=true;
    const endpoint=authMode==='register'?'/api/auth/register':authMode==='reset'?'/api/auth/reset-password':'/api/auth/login';
    const payload=authMode==='register'?{email,password,name,data,...(otpCode?{otpCode}:{})}:authMode==='reset'?{email,code:otpCode,password}:{email,password};
    let response,result;
    try{
      response=await fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(payload)
      });
      result=await response.json();
    }catch(error){
      button.disabled=false;$('#le').textContent='Could not reach Aurelia. Check your connection and try again.';return;
    }
    if(!response.ok){button.disabled=false;$('#le').textContent=result.error||'Your request could not be completed.';return}
    user=result.user.email;S=clean(result.user.data)||blank();S.name=result.user.name||S.name;saveFailed=false;saveVersion++;
    if(authMode==='register'&&includeLegacy){put(SESSION,null);if(legacyPhone)put(USER+legacyPhone,null);put('aurelia2027.v1',null);legacyData=blank();hasLegacyData=false}
    enter();
  };
}
function enter(){tab='today';sel=clamp(today());month=day(sel).getMonth();render();scrollTo(0,0);if(shownOn!==iso(new Date()))showThought();checkReminders()}
function themeSegHtml(){
  const cur=getTheme();
  return `<label>Theme</label><div class="theme-seg" role="group" aria-label="Theme"><button type="button" data-set-theme="dark" class="${cur==='dark'?'on':''}">${MOON_SVG}<span>Dark</span></button><button type="button" data-set-theme="bright" class="${cur==='bright'?'on':''}">${SUN_SVG}<span>Light</span></button></div>`;
}
function bindThemeSeg(){
  $('#sheet').querySelectorAll('[data-set-theme]').forEach(b=>b.onclick=()=>{
    applyTheme(b.dataset.setTheme);
    $('#sheet').querySelectorAll('[data-set-theme]').forEach(x=>x.classList.toggle('on',x.dataset.setTheme===getTheme()));
    render();
  });
}
function profileSheet(){
  if(demo){
    openSheet(`<div style="text-align:center">${avatar(S,1)}<h2 style="margin-top:12px">${esc(S.name||'Preview')}</h2><p class="mute">Preview mode · changes are not saved</p></div>
    ${themeSegHtml()}
    <div class="menu-list">
      <a class="menu-item" href="${APK_URL}" target="_blank" rel="noopener noreferrer" download="Aurelia-2027.apk" style="text-decoration:none"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.dl}</svg>Download My App (APK)</span><span>↓</span></a>
      <button class="menu-item" type="button" id="sup"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.support}</svg>Customer Support</span><span>›</span></button>
      <button class="menu-item danger" type="button" id="exit-demo"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.out}</svg>Exit preview mode</span><span>›</span></button>
      <button class="menu-item" type="button" id="x"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>Close</span><span>×</span></button>
    </div>`);
    bindThemeSeg();
    $('#sup').onclick=supportSheet;
    $('#exit-demo').onclick=()=>{close();toggleDemo()};
    $('#x').onclick=close;
    return;
  }
  openSheet(`<div style="text-align:center">${avatar(S,1)}</div>
  <label for="pn">Your name</label><input type="text" id="pn" maxlength="30" value="${esc(S.name)}"><label>Email address</label><p>${esc(user)}</p>
  ${themeSegHtml()}
  <div class="err" id="pe" role="alert"></div><p class="mute" id="pok" style="margin-top:8px;color:var(--gold)"></p><button class="cta" id="ok">Save</button>
  <div class="menu-list">
    <a class="menu-item" href="${APK_URL}" target="_blank" rel="noopener noreferrer" download="Aurelia-2027.apk" style="text-decoration:none"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.dl}</svg>Download My App (APK)</span><span>↓</span></a>
    <button class="menu-item" type="button" id="shr"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.share}</svg>Share with friends</span><span>›</span></button>
    <button class="menu-item" type="button" id="sup"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.support}</svg>Customer Support</span><span>›</span></button>
    <button class="menu-item" type="button" id="al"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.alert}</svg>Turn on alerts</span><span>›</span></button>
    <button class="menu-item danger" type="button" id="out"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true">${SIDE_ICONS.out}</svg>Sign out</span><span>›</span></button>
    <button class="menu-item" type="button" id="x"><span class="menu-item-l"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>Close</span><span>×</span></button>
  </div>`);
  bindThemeSeg();
  $('#shr').onclick=()=>shareApp($('#pok'),$('#pe'));
  $('#sup').onclick=supportSheet;
  $('#ok').onclick=()=>{S.name=$('#pn').value.trim();save();close();render()};
  $('#al').onclick=askAlerts;
  $('#out').onclick=()=>signOutUser($('#out'),$('#pe'));
  $('#x').onclick=close;
}
const supHistory=[];
const SUP_PROBLEMS=['Tasks not syncing','Reminders issue','App update / crash','Edit or delete habit'];
function supportSheet(){
  const msgsHtml=supHistory.length
    ?supHistory.map(m=>`<div class="ai-msg ${m.role==='user'?'user':'bot'}">${esc(m.content)}</div>`).join('')
    :`<div class="ai-empty-center"><div class="ai-msg bot" style="align-self:center;text-align:center">Welcome${S.name?', '+esc(S.name):''} to <b>Customer Support</b>! How can I help you today?</div><div class="chips" style="justify-content:center;max-width:360px">${SUP_PROBLEMS.map(q=>`<button type="button" class="sup-quick" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`;
  openSheet(`<div class="ai-full-inner"><div class="ai-head"><div class="ai-title-row"><button class="arrow" type="button" id="sx" aria-label="Back" title="Back" style="width:36px;height:36px;font-size:20px">‹</button><span class="ai-bot-avatar">${AI_SVG}</span><div><div class="eyebrow">Aurelia</div><h2 style="margin:0;font-size:22px">Customer Support</h2></div></div></div>
  <div class="ai-msgs" id="sup-msgs">${msgsHtml}</div>
  <div class="err" id="sup-cerr" role="alert"></div>
  <form class="ai-form" id="sup-cform"><input type="text" id="sup-cin" maxlength="1000" placeholder="Describe your issue or ask a question..." autocomplete="off"><button type="submit" id="sup-csend">Send</button></form></div>`,true);
  $('#sx').onclick=close;
  const box=$('#sup-msgs');if(box)box.scrollTop=box.scrollHeight;
  const sendSup=async text=>{
    const txt=text.trim(),btn=$('#sup-csend'),inp=$('#sup-cin');
    if(!txt||btn.disabled)return;
    $('#sup-cerr').textContent='';inp.value='';btn.disabled=true;inp.disabled=true;
    supHistory.push({role:'user',content:txt});
    box.innerHTML=supHistory.map(m=>`<div class="ai-msg ${m.role==='user'?'user':'bot'}">${esc(m.content)}</div>`).join('');
    box.scrollTop=box.scrollHeight;
    try{
      const r=await fetch('/api/support/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:txt,history:supHistory.slice(-8)})});
      const d=await r.json();
      if(!r.ok)throw new Error(d.error||'Could not get a reply.');
      supHistory.push({role:'assistant',content:d.reply});
      box.innerHTML=supHistory.map(m=>`<div class="ai-msg ${m.role==='user'?'user':'bot'}">${esc(m.content)}</div>`).join('');
      box.scrollTop=box.scrollHeight;
    }catch(err){
      $('#sup-cerr').textContent=err.message||'Could not reach AI Support.';
    }finally{btn.disabled=false;inp.disabled=false;inp.focus()}
  };
  $('#sup-cform').onsubmit=e=>{e.preventDefault();sendSup($('#sup-cin').value)};
  $('#sheet').querySelectorAll('.sup-quick').forEach(b=>b.onclick=()=>sendSup(b.dataset.q));
}
const clock=t=>{const[h,m]=t.split(':').map(Number);return(h%12||12)+':'+pad(m)+(h<12?' AM':' PM')};
async function askAlerts(){
  const b=$('#pe')||$('#er');let msg='Alerts are not supported here. Use "Add to phone calendar" on a task.';
  try{if('Notification'in window){const p=await Notification.requestPermission();if(p==='granted')msg='Alerts are on. They work while the app is open.'}}catch(e){}
  if(b)b.textContent=msg;
}
function icsFor(t){
  let first=t.start;if(t.repeat==='days')for(let i=0;i<7&&!sched(t,first);i++)first=add(first,1);
  const c=x=>x.replace(/-/g,''),tm=t.time.replace(':','')+'00',until=c(t.end)+'T235959';
  const rule=t.repeat==='daily'?`RRULE:FREQ=DAILY;UNTIL=${until}`:t.repeat==='days'?`RRULE:FREQ=WEEKLY;BYDAY=${t.days.map(i=>['SU','MO','TU','WE','TH','FR','SA'][i]).join(',')};UNTIL=${until}`:'';
  const title='Aurelia: '+t.name.replace(/\\/g,'\\\\').replace(/([,;])/g,'\\$1').replace(/[\r\n]+/g,' ');
  const stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Aurelia//2027//EN','BEGIN:VEVENT',`UID:${t.id}@aurelia2027`,`DTSTAMP:${stamp}`,`DTSTART:${c(first)}T${tm}`,'DURATION:PT10M',rule,`SUMMARY:${title}`,'DESCRIPTION:Your task is pending. Complete it and mark it in Aurelia.','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Task pending','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n');
}
function reminderSheet(t){
  openSheet(`<div class="eyebrow">Reminder</div><h2>${clock(t.time)}</h2><p>${esc(t.name)}</p><p class="mute" style="margin-top:10px">To get a reminder even when the app is closed, add this task to your phone calendar. Open the downloaded file and tap Add.</p>
  <button class="cta" id="cal">Add to phone calendar</button><div class="err" id="er" role="alert"></div><div class="acts"><button class="pill" id="al">Also alert me in the app</button><button class="pill" id="x">Done</button></div>`);
  $('#cal').onclick=()=>saveFile('aurelia-reminder.ics',icsFor(t),'text/calendar','#er');
  $('#al').onclick=askAlerts;$('#x').onclick=close;
}
let shownOn='';
function showThought(){
  const d=iso(new Date());shownOn=d;$('.splash')?.remove();
  const el=document.createElement('div');el.className='splash';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Thought of the day');
  el.innerHTML=`<div class="bg-img bg-splash"><div class="eyebrow">Thought of the day</div><h2>“${thought(d)}”</h2><p class="mute">${nice(d)}</p><button class="cta">Start my day</button></div>`;
  document.body.append(el);const b=el.querySelector('button');b.onclick=()=>el.remove();b.focus();
}
const sent=new Set();
async function checkReminders(){
  if(!user||demo)return;
  const n=new Date(),d=iso(n),now=pad(n.getHours())+':'+pad(n.getMinutes());
  const due=S.tasks.filter(t=>t.time&&t.time<=now&&sched(t,d)&&!mark(d,t)&&!sent.has(user+d+t.id+t.time));
  if(!due.length)return;
  due.forEach(t=>sent.add(user+d+t.id+t.time));
  const text=due.length===1?`${due[0].name} is pending. Please complete it.`:`${due.length} tasks are pending: ${due.map(t=>t.name).join(', ')}`;
  $('.alert')?.remove();const a=document.createElement('div');a.className='alert';a.setAttribute('role','alert');
  a.innerHTML=`<div>🔔 ${esc(text)}</div><button>OK</button>`;a.lastChild.onclick=()=>a.remove();document.body.append(a);
  try{if(window.Notification&&Notification.permission==='granted'){const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
    reg?reg.showNotification('Aurelia',{body:text,icon:'icon.png'}):new Notification('Aurelia',{body:text})}}catch(e){}
}
setInterval(checkReminders,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if((user||demo)&&shownOn!==iso(new Date()))showThought();checkReminders()}});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function taskSheet(t){
  let cat=t?t.cat:CATS[0],part=t?t.part:'Day';const days=new Set(t?t.days:[1,2,3,4,5]);
  const [storedHour,storedMinute]=t&&t.time?t.time.split(':'):['',''];
  const hour12=storedHour?String((Number(storedHour)%12)||12):'';
  const period=storedHour?(Number(storedHour)>=12?'PM':'AM'):'';
  const timeResult=()=>{
    const hour=$('#tm-hour').value,minute=$('#tm-minute').value,ampm=$('#tm-period').value;
    if(!hour&&!minute&&!ampm)return{value:'',partial:false};
    if(!hour||!minute||!ampm)return{value:'',partial:true};
    return{value:pad((Number(hour)%12)+(ampm==='PM'?12:0))+':'+minute,partial:false};
  };
  openSheet(`<div class="eyebrow">${t?'Change':'Add'}</div><h2>${t?'Edit task':'New task'}</h2><label for="tn">Task</label><input type="text" id="tn" maxlength="80" placeholder="e.g. Twenty minutes of yoga" value="${t?esc(t.name):''}">
  <label>Category</label><div class="chips" id="ic">${CATS.map(c=>`<button data-v="${c}" class="${c===cat?'on':''}">${c}</button>`).join('')}</div>
  <label for="rp">Repeat</label><select id="rp"><option value="daily">Every day</option><option value="once">One time</option><option value="days">Selected weekdays</option></select>
  <div class="chips" id="wd" style="margin-top:8px">${WD.map((w,i)=>`<button data-v="${i}" class="${days.has(i)?'on':''}">${w.slice(0,3)}</button>`).join('')}</div>
  <label for="sd">Starting on</label><input type="date" id="sd" min="${FIRST}" max="${LAST}" value="${t?t.start:sel}">
  <label>Remind me at (optional)</label><div class="time-parts">
  <select id="tm-hour" aria-label="Hour"><option value="">--</option>${Array.from({length:12},(_,i)=>{const v=String(i+1);return`<option value="${v}" ${v===hour12?'selected':''}>${pad(i+1)}</option>`}).join('')}</select>
  <select id="tm-minute" aria-label="Minute"><option value="">--</option>${Array.from({length:60},(_,i)=>{const v=pad(i);return`<option value="${v}" ${v===storedMinute?'selected':''}>${v}</option>`}).join('')}</select>
  <select id="tm-period" aria-label="AM or PM"><option value="">--</option><option value="AM" ${period==='AM'?'selected':''}>AM</option><option value="PM" ${period==='PM'?'selected':''}>PM</option></select></div>
  <button class="link" type="button" id="clear-time">Clear reminder time</button>
  <label>Day or night task</label><div class="chips" id="pt">${['Day','Night'].map(x=>`<button data-v="${x}" class="${x===part?'on':''}">${x}</button>`).join('')}</div>
  <div class="err" id="er" role="alert"></div><button class="cta" id="ok">Save task</button>
  <div class="acts"><button class="pill" id="x">Cancel</button>${t?'<button class="pill" id="stop">End from this day</button><button class="pill" id="del">Delete</button>':''}</div>`);
  const rp=$('#rp');rp.value=t?t.repeat:'daily';const sync=()=>$('#wd').style.display=rp.value==='days'?'flex':'none';rp.onchange=sync;sync();
  $('#ic').onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.v;$('#ic').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
  $('#wd').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=+b.dataset.v;days.has(v)?days.delete(v):days.add(v);b.classList.toggle('on',days.has(v))};
  const setPart=v=>{part=v;$('#pt').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v===v))};
  $('#pt').onclick=e=>{const b=e.target.closest('button');if(b)setPart(b.dataset.v)};
  const syncTime=()=>{const time=timeResult();if(time.value)setPart(partOf(time.value))};
  ['#tm-hour','#tm-minute','#tm-period'].forEach(id=>$(id).onchange=syncTime);
  $('#clear-time').onclick=()=>{$('#tm-hour').value='';$('#tm-minute').value='';$('#tm-period').value=''};
  $('#x').onclick=close;
  $('#ok').onclick=()=>{const name=$('#tn').value.trim(),start=$('#sd').value;
    if(!name)return $('#er').textContent='Please enter a task name.';
    if(!start||start<FIRST||start>LAST)return $('#er').textContent='Choose a date in 2027.';
    if(rp.value==='days'&&!days.size)return $('#er').textContent='Choose at least one weekday.';
    const time=timeResult();if(time.partial)return $('#er').textContent='Choose the hour, minute, and AM/PM, or clear the reminder time.';
    const n={id:t?t.id:uid(),name,cat,start,end:t&&t.end>=start?t.end:LAST,repeat:rp.value,days:[...days].sort(),time:time.value,part};
    if(t)S.tasks[S.tasks.indexOf(t)]=n;else S.tasks.push(n);save();close();render();if(n.time)reminderSheet(n)};
  if(t){
    $('#stop').onclick=()=>{if(sel<=t.start)return $('#er').textContent='This is its first day. Use Delete instead.';t.end=add(sel,-1);save();close();render()};
    let sure=false;$('#del').onclick=e=>{if(!sure){sure=true;e.target.textContent='Tap again to confirm';return}S.tasks=S.tasks.filter(x=>x!==t);Object.values(S.marks).forEach(m=>delete m[t.id]);save();close();render()};
  }
}
function toggleDemo(){
  demo=!demo;
  if(demo){S=blank();S.name='Sophia';S.tasks=STARTERS.slice(0,5).map(([name,cat],i)=>({id:'d'+i,name,cat,start:FIRST,end:LAST,repeat:'daily',days:[],time:['06:00','07:00','13:00','21:00','22:00'][i],part:i>2?'Night':'Day'}));
    let k=7;for(let d=FIRST;d<'2027-03-18';d=add(d,1)){S.marks[d]={};const chance=d<'2027-02-01'?.68:d<'2027-03-08'?.82:1;S.tasks.forEach(t=>{k=(k*75+74)%65537;S.marks[d][t.id]=k/65537<chance?1:-1})}
    S.marks['2027-03-18']={d0:1,d1:1,d2:1}}
  else S=load();
  sel=clamp(today());month=day(sel).getMonth();render();scrollTo(0,0);
}
async function saveFile(filename,data,type,out){
  try{if(window.claude&&window.claude.use){const d=await window.claude.use('downloads');if(!d)throw 0;await d.save({filename,data})}
    else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=filename;a.click()}
  }catch(e){const b=$(out);if(b)b.textContent='The file was not downloaded.'}
}
const exportData=()=>saveFile('aurelia-2027-backup.json',JSON.stringify(S),'application/json','#bk');
$('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let n=null;try{n=clean(JSON.parse(await f.text()))}catch(x){}
  if(!n){$('#bk').textContent='That is not an Aurelia backup file.';return}
  openSheet(`<h2>Restore backup?</h2><p class="mute">Your current data will be replaced by this file (${n.tasks.length} tasks).</p><button class="cta" id="ok">Replace</button><div class="acts"><button class="pill" id="x">Cancel</button></div>`);
  $('#ok').onclick=()=>{demo=false;S=n;save();close();render()};$('#x').onclick=close};
document.addEventListener('click',e=>{
  if(e.target.id==='veil')return close();
  const nb=e.target.closest('[data-tab]');if(nb){tab=nb.dataset.tab;render();scrollTo(0,0);return}
  if(e.target.closest('#who'))return profileSheet();
  const thBtn=e.target.closest('#side-panel [data-set-theme], #side-dock [data-set-theme]');
  if(thBtn){applyTheme(thBtn.dataset.setTheme);render();return}
  const sb=e.target.closest('[data-side]');
  if(sb){
    const sa=sb.dataset.side;
    if(sa==='profile')return profileSheet();
    if(sa==='share')return shareApp();
    if(sa==='support')return supportSheet();
    if(sa==='alerts'){askAlerts().then(()=>toastMsg('Alert permission checked.'));return}
    if(sa==='exit-demo')return toggleDemo();
    if(sa==='signout')return signOutUser(sb);
    return;
  }
  const b=e.target.closest('[data-a]');if(!b)return;const{a,id,d,i}=b.dataset,t=S.tasks.find(x=>x.id===id);
  if(a==='y'||a==='n'){const v=a==='y'?1:-1;setMark(sel,id,mark(sel,t)===v?0:v)}
  else if(a==='cell'){const m=mark(d,t),x=b.closest('.scroll').scrollLeft;setMark(d,id,m===0?1:m===1?-1:0);$('#view .scroll').scrollLeft=x}
  else if(a==='prev'||a==='next'){sel=clamp(add(sel,a==='next'?1:-1));render()}
  else if(a==='mprev'||a==='mnext'){month=Math.min(11,Math.max(0,month+(a==='mnext'?1:-1)));render()}
  else if(a==='go'){sel=d;tab='today';render();scrollTo(0,0)}
  else if(a==='starter'){const[name,cat]=STARTERS[+i];S.tasks.push({id:uid(),name,cat,start:sel,end:LAST,repeat:'daily',days:[],time:'',part:name.startsWith('Evening')?'Night':'Day'});save();render()}
  else if(a==='new')taskSheet();else if(a==='edit')taskSheet(t);else if(a==='demo')toggleDemo();else if(a==='export')exportData();else if(a==='import')$('#file').click();
});
document.addEventListener('input',e=>{if(e.target.id==='memo'){S.notes[sel]=e.target.value;save()}});
document.addEventListener('change',e=>{if(e.target.id==='pick'&&e.target.value){sel=clamp(e.target.value);month=day(sel).getMonth();render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
async function initialize(){
  try{
    const response=await fetch('/api/auth/session');
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Your account could not be loaded.');
    if(result.user){user=result.user.email;S=clean(result.user.data)||blank();S.name=result.user.name||S.name;enter()}
    else{user='';S=blank();render()}
  }catch(error){
    user='';S=blank();render();
    const message=$('#le');if(message)message.textContent=error.message||'Your account could not be loaded. Please try again.';
  }
  checkReminders();
}
const aiHistory=[];let aiProvider='Gemini',aiBusy=false;
const AI_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v3"/><circle cx="12" cy="2" r="1"/><rect x="4" y="6" width="16" height="12" rx="4"/><path d="M2 11h2M20 11h2"/><circle cx="9.5" cy="11.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="11.5" r="1.2" fill="currentColor" stroke="none"/><path d="M9 15h6"/></svg>';
function findTaskMatch(a){
  if(a.id){const byId=S.tasks.find(t=>t.id===a.id);if(byId)return byId}
  const q=(a.name||'').trim().toLowerCase();
  if(!q)return null;
  return S.tasks.find(t=>t.name.toLowerCase()===q)||S.tasks.find(t=>t.name.toLowerCase().includes(q))||S.tasks.find(t=>q.includes(t.name.toLowerCase()))||null;
}
function applyAiActions(actions){
  const logs=[];
  if(!Array.isArray(actions)||!actions.length)return logs;
  const td=today();let changed=false;
  for(const a of actions){
    if(a.type==='create_task'&&a.name){
      const start=a.start&&a.start>=td&&a.start<=LAST?a.start:td;
      const end=a.end&&a.end>=start&&a.end<=LAST?a.end:LAST;
      const t={id:uid(),name:a.name.slice(0,80),cat:CATS.includes(a.cat)?a.cat:'Wellness',start,end,repeat:['once','daily','days'].includes(a.repeat)?a.repeat:'daily',days:Array.isArray(a.days)?a.days:[],time:isTime(a.time)?a.time:'',part:a.part==='Night'?'Night':'Day'};
      S.tasks.push(t);changed=true;logs.push(`✓ Saved: ${t.name}`);
    }else if(a.type==='delete_task'){
      const t=findTaskMatch(a);
      if(t){S.tasks=S.tasks.filter(x=>x!==t);Object.values(S.marks).forEach(m=>delete m[t.id]);changed=true;logs.push(`🗑 Deleted: ${t.name}`)}
    }else if(a.type==='complete_task'||a.type==='miss_task'){
      const t=findTaskMatch(a);
      if(t){setMark(td,t.id,a.type==='complete_task'?1:-1);logs.push(`${a.type==='complete_task'?'✓ Completed':'✕ Missed'}: ${t.name}`)}
    }else if(a.type==='set_theme'){
      const th=a.theme==='dark'?'dark':'bright';
      applyTheme(th);changed=true;logs.push(`Theme: ${th==='dark'?'Dark':'Light'}`);
    }else if(a.type==='set_note'&&typeof a.note==='string'){
      S.notes[td]=a.note.slice(0,600);changed=true;logs.push('✓ Note updated');
    }else if(a.type==='start_timer'){
      if(a.mode==='stopwatch'){T.mode='stopwatch';T.swStart=Date.now();T.swRun=true;logs.push('⏱ Stopwatch started')}
      else{T.mode='countdown';const ms=((Number(a.minutes)||0)*60+(Number(a.seconds)||0))*1000||25*60000;T.cdTotal=ms;T.cdLeft=ms;T.cdEnd=Date.now()+ms;T.cdRun=true;logs.push(`⏱ Timer started (${Math.round(ms/60000)}m)`)}
      tab='timer';changed=true;
    }else if(a.type==='stop_timer'){
      if(T.swRun){T.swBase=swMs();T.swRun=false}
      if(T.cdRun){T.cdLeft=cdMs();T.cdRun=false}
      changed=true;logs.push('⏱ Timer paused');
    }else if(a.type==='add_steps'&&a.steps>0){
      const sk='aurelia.steps.'+iso(new Date());const cur=Math.max(0,parseInt(get(sk)||'0',10)||0);
      put(sk,String(cur+a.steps));tab='timer';changed=true;logs.push(`+${a.steps} steps`);
    }else if(a.type==='navigate'&&['today','journal','year','insights','timer'].includes(a.tab)){
      tab=a.tab;changed=true;logs.push(`Opened ${a.tab}`);
    }
  }
  if(changed){save();render()}
  return logs;
}
function aiCoachSheet(){
  const msgsHtml=aiHistory.length
    ?aiHistory.map(m=>`<div class="ai-msg ${m.role==='user'?'user':'bot'}">${esc(m.content)}${m.logs&&m.logs.length?`<div class="ai-acts-log">${m.logs.map(l=>`<span class="ai-act-pill">${esc(l)}</span>`).join('')}</div>`:''}</div>`).join('')
    :`<div class="ai-empty-center"><div class="ai-msg bot" style="align-self:center;text-align:center">Welcome${S.name?', '+esc(S.name):''}! How can I help you today?</div><div class="chips" style="justify-content:center">${['Add daily study at 7 AM','Mark my first task done','Tell me something interesting'].map(q=>`<button type="button" class="ai-quick" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`;
  openSheet(`<div class="ai-full-inner"><div class="ai-head"><div class="ai-title-row"><button class="arrow" type="button" id="ai-x" aria-label="Back" title="Back" style="width:36px;height:36px;font-size:20px">‹</button><span class="ai-bot-avatar">${AI_SVG}</span><div><div class="eyebrow">Aurelia</div><h2 style="margin:0;font-size:22px">AI Coach</h2></div></div></div>
  <div class="ai-msgs" id="ai-msgs">${msgsHtml}</div>
  <div class="err" id="ai-err" role="alert"></div>
  <form class="ai-form" id="ai-form"><input type="text" id="ai-in" maxlength="1000" placeholder="Ask anything or assign a task..." autocomplete="off" ${aiBusy?'disabled':''}><button type="submit" ${aiBusy?'disabled':''}>${aiBusy?'...':'Send'}</button></form></div>`,true);
  const box=$('#ai-msgs');if(box)box.scrollTop=box.scrollHeight;
  $('#ai-x').onclick=close;
  const sendMsg=async text=>{
    const msg=text.trim();if(!msg||aiBusy)return;
    aiHistory.push({role:'user',content:msg});aiBusy=true;aiCoachSheet();
    try{
      const td=today();
      const tasksPayload=S.tasks.map(t=>({id:t.id,name:t.name,cat:t.cat,repeat:t.repeat,time:t.time,part:t.part,doneToday:mark(td,t)}));
      const res=await fetch('/api/ai/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:msg,today:td,userName:S.name,tasks:tasksPayload,history:aiHistory.slice(-8).map(m=>({role:m.role,content:m.content}))})});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||'AI Coach could not respond.');
      aiProvider=data.provider||aiProvider;
      const logs=applyAiActions(data.actions);
      aiHistory.push({role:'assistant',content:data.reply||'Done!',logs});
    }catch(err){
      aiHistory.push({role:'assistant',content:err.message||'Could not reach AI Coach.'});
    }finally{aiBusy=false;aiCoachSheet()}
  };
  $('#ai-form').onsubmit=e=>{e.preventDefault();sendMsg($('#ai-in').value)};
  $('#sheet').querySelectorAll('.ai-quick').forEach(b=>b.onclick=()=>sendMsg(b.dataset.q));
}
(function initAiFab(){
  const fab=$('#ai-fab');if(!fab)return;
  fab.innerHTML=`${AI_SVG}<span>AI Coach</span>`;
  try{const p=JSON.parse(get('aurelia.ai.pos')||'null');if(p&&typeof p.left==='number'&&typeof p.top==='number'){fab.style.left=Math.max(8,Math.min(window.innerWidth-130,p.left))+'px';fab.style.top=Math.max(8,Math.min(window.innerHeight-54,p.top))+'px';fab.style.right='auto';fab.style.bottom='auto'}}catch(e){}
  let sx=0,sy=0,sl=0,st=0,moved=false,down=false;
  fab.addEventListener('pointerdown',e=>{
    down=true;moved=false;sx=e.clientX;sy=e.clientY;
    const r=fab.getBoundingClientRect();sl=r.left;st=r.top;
    fab.setPointerCapture(e.pointerId);
  });
  fab.addEventListener('pointermove',e=>{
    if(!down)return;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)>5||Math.abs(dy)>5)moved=true;
    if(!moved)return;
    const nl=Math.max(8,Math.min(window.innerWidth-fab.offsetWidth-8,sl+dx));
    const nt=Math.max(8,Math.min(window.innerHeight-fab.offsetHeight-8,st+dy));
    fab.style.left=nl+'px';fab.style.top=nt+'px';fab.style.right='auto';fab.style.bottom='auto';
  });
  fab.addEventListener('pointerup',()=>{
    if(!down)return;down=false;
    if(moved){const r=fab.getBoundingClientRect();put('aurelia.ai.pos',JSON.stringify({left:r.left,top:r.top}))}
    else aiCoachSheet();
  });
})();
render();initialize();
if(/^https?:$/.test(location.protocol)&&!window.claude&&'serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});