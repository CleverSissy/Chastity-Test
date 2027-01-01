const $=id=>document.getElementById(id),KEY='tracker-test-v3',OLD='chastity-orgasm-tracker-v2';
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const date=s=>new Date(s+'T12:00'),shift=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return iso(d)},today=()=>iso(new Date()),num=v=>Number(v)||0;
const safe=s=>String(s??'').replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
// The test app keeps its own copy. The current app's data is only ever read.
let data={entries:[]};try{data={entries:[],...JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLD)||'{}')}}catch{}
let map,tab='Calendar',cur=date(today()),sel;
const index=()=>map=new Map(data.entries.map(e=>[e.date,e]));
const save=()=>{index();try{localStorage.setItem(KEY,JSON.stringify(data))}catch{alert('Saving is blocked. Download a backup.')}render()};
const hours=e=>!e?0:e.status==='locked_all'?num(e.hoursLocked??24):e.status==='locked_part'?num(e.hoursLocked):0;
const locked=e=>e.status==='locked_all'&&hours(e)>=24;
const iced=d=>data.entries.some(e=>num(e.unlockedOrgasms)&&e.date<=d&&d<=shift(e.date,7));
const missed=d=>!!data.strictFrom&&d>=data.strictFrom&&d<shift(today(),-1)&&!map.get(d);
const canEdit=d=>d<=today()&&(!data.entries.length||d===today()||(d===shift(today(),-1)&&!map.get(d)));
const RANKS=[[0,'New to the Key'],[250,'Locked Novice'],[1000,'Good Girl'],[3000,'Devoted Good Girl'],[7500,'Keeper of the Cage'],[15000,'Chastity Princess'],[30000,'Chastity Queen']];
function score(){
 const got=originals(),days={};let points=0,run=0,best=0,frozen='';
 const first=data.entries.map(e=>e.date).sort()[0];
 if(first)for(let d=first;d<=today();d=shift(d,1)){
  const e=map.get(d),h=!!e?.healthDay;
  if(!e){if(d!==today())run=0;if(missed(d))points+=days[d]=-25;continue}
  const o=num(e.sissygasms),bad=num(e.unlockedOrgasms),full=locked(e);if(bad)frozen=shift(d,7);
  if(!h){run=full?run+1:0;best=Math.max(best,run)}
  const p=h?5:5+(full?25:Math.floor(hours(e)/2))+(o?0:10)-25*o+(full&&run%7===0?100:0);
  points+=days[d]=(d<=frozen?0:Math.max(0,p))-5000*bad;
 }
 for(const [k,,,p] of ACH)if(got[k])points+=p;
 for(const g of data.grants||[])points+=g.points;
 return{points,got,run,best,days};
}
const cls=d=>{const e=map.get(d);return d>today()?'':iced(d)?'cold':num(e?.sissygasms)?'hit':e?.healthDay?'health':missed(d)?'missed':!e?'':locked(e)?'full':hours(e)?'part':'free'};
const avatar=()=>`<span class="avatar"><img src="${safe(String(data.photo||'').startsWith('data:image/')?data.photo:'icon-180.png')}" alt=""></span>`;
const head=(small,title)=>`<div class="head"><div><small>${small}</small><span id="name">${title}</span></div>${avatar()}</div>`;
const rankName=p=>p<0?'Frozen Little Failure':RANKS.filter(r=>p>=r[0]).pop()[1];
function calendar(){
 const y=cur.getFullYear(),m=cur.getMonth(),p=score().points,h=new Date().getHours();let g=[...'MTWTFSS'].map(x=>`<small>${x}</small>`).join('')+'<span></span>'.repeat((new Date(y,m,1).getDay()+6)%7);
 for(let n=1;n<=new Date(y,m+1,0).getDate();n++){const d=iso(new Date(y,m,n)),c=cls(d);
  g+=`<button class="day ${c} ${d===today()?'now':''}" data-d="${d}" style="--f:${hours(map.get(d))/.24}%" ${d>today()&&c!=='cold'?'disabled':''} aria-label="${d} ${c}"><span>${n}</span>${c==='cold'?'<canvas class="ice" width="140" height="140"></canvas>'+FLAKE:c==='hit'?'<s></s><s></s><s></s><s></s><u></u>':c==='health'?PLUS:''}</button>`}
 return head(h<12?'Good morning':h<18?'Good afternoon':'Good evening',safe(data.name||'Princess'))+
 `<div class="card hero"><div class="ring" id="ring"><div><b id="days"></b><span>days</span></div></div><div><p style="font-size:13px;opacity:.85">Locked for</p><p id="timer" style="font-size:24px;font-weight:600"></p><p id="goal" style="font-size:13px"></p><span class="pill">${p.toLocaleString()} pts</span><span class="pill">${rankName(p)}</span></div></div>`+
 (data.message?`<div class="card"><small class="dim">From your keyholder</small><h3>“${safe(data.message)}”</h3></div>`:'')+
 `<div class="card"><div class="row"><h2>${cur.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2><span class="row"><button class="icon" data-a="prev" aria-label="Previous">‹</button><button class="icon" data-a="next" aria-label="Next">›</button></span></div><div class="grid">${g}</div><div class="legend">${[["full","Locked"],["part","Part day"],["free","Unlocked"],["hit","Sissygasm"],["health","Health"],["cold","Frozen"],["missed","Missed"]].map(([k,l])=>`<span><i class="k ${k}"></i>${l}</span>`).join("")}</div></div>`;
}
function stats(){
 const y=new Date().getFullYear(),s=score(),M=[...'JFMAMJJASOND'];let dots='';
 const mon=M.map((_,i)=>Math.round(data.entries.filter(e=>e.date.startsWith(`${y}-${String(i+1).padStart(2,'0')}`)).reduce((a,e)=>a+hours(e),0))),max=Math.max(1,...mon);
 for(let i=0;i<12;i++){dots+=`<span>${M[i]}</span>`;for(let n=1;n<=31;n++){const d=new Date(y,i,n),h=hours(map.get(iso(d)));dots+=d.getMonth()===i?`<i style="${h?`background:rgba(232,52,139,${.2+h/30})`:''}"></i>`:'<b></b>'}}
 const all=data.entries.length*24,share=all?Math.round(data.entries.reduce((a,e)=>a+hours(e),0)/all*100):0;
 return head('Your progress','Stats')+`<div class="card hero"><div class="ring" style="--p:${share}"><div><b>${share}</b><span>% locked</span></div></div><div><h3>Beautifully behaved</h3><p>${mon.reduce((a,b)=>a+b,0).toLocaleString()} hours sealed in ${y}</p></div></div>
 <div class="tiles"><div class="card"><b>${s.run}</b><small>streak</small></div><div class="card"><b>${s.best}</b><small>best</small></div><div class="card"><b>${data.entries.length}</b><small>logged</small></div></div>
 <div class="card"><h3>Your year</h3><div class="year">${dots}</div></div><div class="card"><div class="row"><h3>Hours locked</h3><span class="dim" id="tip">Tap a month</span></div><div class="bars">${mon.map((v,i)=>`<button data-m="${i}: ${v}" aria-label="Month ${i+1}: ${v} hours"><i style="height:${4+v/max*82}%"></i>${M[i]}</button>`).join('')}</div></div>`;
}
function awards(){
 const{points,got}=score(),i=Math.max(0,RANKS.filter(r=>points>=r[0]).length-1),next=points<0?RANKS[0]:RANKS[i+1];
 return head('Your rewards','Awards')+`<div class="card hero" style="display:block"><span class="pill">${rankName(points)}</span><p style="font-size:44px;font-weight:600">${points.toLocaleString()}</p><div class="bar"><i style="width:${next?Math.max(0,(points-RANKS[i][0])/(next[0]-RANKS[i][0])*100):100}%"></i></div><p>${next?`${(next[0]-points).toLocaleString()} to ${next[1]}`:'Top rank'}</p></div>`+
 [...new Set(ACH.map(a=>a[4]))].map(c=>{const l=ACH.filter(a=>a[4]===c),n=l.filter(a=>got[a[0]]).length;return`<details class="card"><summary><span class="medal" style="--p:${n/l.length*100}">${n}</span><span>${c}<br><small class="dim">${n} of ${l.length} earned</small></span></summary>${l.map(([k,name,d,p])=>`<div class="ach ${got[k]?'got':''}"><em>${got[k]?'✓':'♡'}</em><div><b>${name}</b> · +${p.toLocaleString()}<br><span class="dim">${d}</span></div></div>`).join('')}</details>`}).join('');
}
// Keyholder mode. The PIN is stored only as a hash; it deters cheating but is not tamper-proof.
let keyOpen=false;
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
function settings(){
 const k=!data.pin?`<p>Your keyholder chooses a PIN.</p><input id="newpin" type="password" inputmode="numeric" placeholder="4+ digits"> <button class="go" data-a="setpin">Turn on</button>`
 :!keyOpen?`<input id="trypin" type="password" inputmode="numeric" placeholder="Keyholder PIN"> <button data-a="open">Unlock controls</button>`
 :`<label>Locked until<input type="date" id="goalDate" value="${safe(data.goalDate||'')}"></label><label>Message<textarea id="message" maxlength="200">${safe(data.message||'')}</textarea></label><label>Reward or penalty points<input type="number" id="grant" placeholder="e.g. 200 or -200"></label><label><input type="checkbox" id="gate" ${data.gate?'checked':''}> Require my PIN to log an unlock (never for health)</label><div class="row"><button class="go" data-a="keysave">Save</button><button data-a="keyoff">Turn off keyholder mode</button></div>`;
 return head('Make it yours','Settings')+`<div class="card"><h3>Keyholder</h3>${k}</div><div class="card"><label>Your name<input id="myname" maxlength="30" value="${safe(data.name||'')}"></label><label><input type="checkbox" id="pops" ${data.noPop?'':'checked'}> Teasing pop-ups</label></div>
 <div class="card row"><button data-a="backup">Download backup</button><button data-a="restore">Restore a backup</button><input type="file" id="file" accept=".json" hidden></div>`;
}
const ICON={Calendar:'M4 7h16v13H4zM4 11h16M8 4v4M16 4v4',Stats:'M5 20v-7M12 20V4M19 20v-11',Awards:'M12 3a6 6 0 100 12 6 6 0 000-12zM9 14l-2 7 5-3 5 3-2-7',Settings:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'};
function render(){
 $('view').innerHTML={Calendar:calendar,Stats:stats,Awards:awards,Settings:settings}[tab]();
 const b=t=>`<button data-t="${t}" aria-pressed="${t===tab}"><svg viewBox="0 0 24 24"><path d="${ICON[t]}"/></svg>${t}</button>`;
 $('nav').innerHTML=b('Calendar')+b('Stats')+`<button class="fab" data-d="${today()}" aria-label="Log today"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>`+b('Awards')+b('Settings');
 tick();
}
// Time since the last logged unlock ended (or since the first logged day).
function tick(){
 const el=$('timer');if(!el)return;
 const last=data.entries.filter(e=>e.date<=today()&&!locked(e)).sort((a,b)=>a.date.localeCompare(b.date)).pop(),first=data.entries.map(e=>e.date).sort()[0];
 let from=first&&new Date(first+'T00:00');
 if(last){from=new Date(`${last.date}T${last.unlockEnd||'23:59'}`);if(last.unlockEnd==='00:00')from.setDate(from.getDate()+1)}
 const s=from?Math.max(0,(Date.now()-from)/1000):0;const d=Math.floor(s/86400),goal=[1,3,7,14,30,60,90,180,365,730].find(n=>n>d)||d+365;
 $('days').textContent=d;el.textContent=`${Math.floor(s/3600)%24}h ${Math.floor(s/60)%60}m`;$('ring').style.setProperty('--p',s/864/goal);
 $('goal').textContent=data.goalDate?`Keyholder: locked until ${data.goalDate}`:`Next milestone: ${goal} day${goal>1?'s':''}`;
}
const F=$('form').elements;
const sync=()=>{const part=F.mode.value==='part';$('times').hidden=!part;F.unlockStart.required=F.unlockEnd.required=part;$('pinrow').hidden=!(part&&data.gate&&data.pin&&!F.healthDay.checked)};
function openDay(d){
 sel=d;const e=map.get(d)||{},ok=canEdit(d);$('form').reset();$('dtitle').textContent=date(d).toLocaleDateString(undefined,{weekday:'short',month:'long',day:'numeric'});
 F.mode.value=e.status&&!locked(e)?'part':'all';for(const n of ['unlockStart','unlockEnd','notes'])F[n].value=e[n]||'';for(const n of ['sissygasms','unlockedOrgasms'])F[n].value=num(e[n]);F.healthDay.checked=!!e.healthDay;
 for(const f of F)if(f.id!=='close')f.disabled=!ok;$('err').textContent=ok?'':'This day is locked.';sync();$('day').showModal();
}
$('form').onchange=sync;$('close').onclick=()=>$('day').close();
$('form').onsubmit=async ev=>{
 ev.preventDefault();if(!canEdit(sel))return;
 let h=24,status='locked_all';
 if(F.mode.value==='part'){
  const m=t=>+t.slice(0,2)*60+ +t.slice(3);let end=m(F.unlockEnd.value);if(end===0||end===1439)end=1440;const len=end-m(F.unlockStart.value);
  if(len<=0)return $('err').textContent='The end time must be later than the start.';
  if(data.gate&&data.pin&&!F.healthDay.checked&&await hash(F.pin.value)!==data.pin)return $('err').textContent='Your keyholder’s PIN is needed. Health unlocks never need it.';
  h=Math.round((1440-len)/.6)/100;status=h?'locked_part':'unlocked';
 }
 data.strictFrom??=data.entries.length?today():sel;
 const e={...map.get(sel),date:sel,status,hoursLocked:h,healthDay:F.healthDay.checked,notes:F.notes.value,sissygasms:num(F.sissygasms.value),unlockedOrgasms:num(F.unlockedOrgasms.value),unlockStart:status==='locked_all'?'':F.unlockStart.value,unlockEnd:status==='locked_all'?'':F.unlockEnd.value};
 data.entries=data.entries.filter(x=>x.date!==sel).concat(e);$('day').close();save();
};
const move=n=>{cur=new Date(cur.getFullYear(),cur.getMonth()+n,1,12);render()};
const act={prev:()=>move(-1),next:()=>move(1),
 setpin:async()=>{const v=$('newpin').value;if(v.length<4)return alert('Use at least 4 digits.');data.pin=await hash(v);save()},
 open:async()=>{if(await hash($('trypin').value)!==data.pin)return alert('Wrong PIN.');keyOpen=true;render()},
 keysave:()=>{data.goalDate=$('goalDate').value;data.message=$('message').value.trim();data.gate=$('gate').checked;const p=num($('grant').value);if(p)(data.grants??=[]).push({date:today(),points:p});keyOpen=false;save()},
 keyoff:()=>{if(!confirm('Turn off keyholder mode?'))return;delete data.pin;delete data.gate;delete data.goalDate;delete data.message;keyOpen=false;save()},
 backup:async()=>{const f=new File([JSON.stringify({app:'chastity-tracker-html',version:1,data})],`tracker-test-${today()}.json`,{type:'application/json'});
  if(/iP(hone|ad)/.test(navigator.userAgent)&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()},
 restore:()=>$('file').click()};
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.s){const i=b.parentElement.querySelector('input');i.value=Math.max(0,num(i.value)+ +b.dataset.s);return}const{t,d,a,m}=b.dataset;
 if(t){tab=t;keyOpen=false;render()}else if(d)openDay(d);else if(a)act[a]();else if(m){const[i,v]=m.split(': ');$('tip').textContent=`${new Date(2000,i).toLocaleString(undefined,{month:'long'})}: ${v} hours`}});
document.addEventListener('change',async ev=>{const t=ev.target;
 if(t.id==='myname'){data.name=t.value.trim();save()}if(t.id==='pops'){data.noPop=!t.checked;save()}
 if(t.id==='file')try{const j=JSON.parse(await t.files[0].text()),d=j.data||j;if(!d.entries.every(e=>/^\d{4}-\d\d-\d\d$/.test(e.date)))throw 0;if(confirm(`Replace test data with ${d.entries.length} days?`)){data={...d,pin:data.pin,gate:data.gate};save()}}catch{alert('That is not a tracker backup.')}});
let x0;document.addEventListener('touchstart',ev=>x0=ev.target.closest('.grid')?ev.touches[0].clientX:null);
document.addEventListener('touchend',ev=>{if(x0==null)return;const dx=ev.changedTouches[0].clientX-x0;if(Math.abs(dx)>60)move(dx<0?1:-1)});
setInterval(tick,30000);
let last=0;const frost=t=>{if(t-last>40){last=t;for(const c of document.querySelectorAll('canvas.ice')){const x=c.getContext('2d');x.clearRect(0,0,140,140);ice(x,0,0,140,(t/4500)%1)}}requestAnimationFrame(frost)};
index();render();requestAnimationFrame(frost);
if(!data.noPop){const v=document.createElement('div');v.className='veil';const p=v.appendChild(document.createElement('p'));p.textContent=LINES[Math.floor(Math.random()*LINES.length)];if(!/\b(edg|ruin|attempt)/i.test(p.textContent)){document.body.append(v);setTimeout(()=>v.remove(),6500)}}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
