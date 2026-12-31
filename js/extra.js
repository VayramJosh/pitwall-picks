function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;$('toasts').appendChild(d);setTimeout(()=>d.remove(),3500)}
document.body.appendChild(Object.assign(document.createElement('div'),{id:'toasts'}));
const hi=(n,y=2026)=>`https://www.youtube.com/results?search_query=${encodeURIComponent('Formula 1 '+y+' '+n+' highlights')}`;
const baseWeekend=weekend;
weekend=function(){baseWeekend();const i=rnd;
document.querySelectorAll('#cal tr').forEach((tr,n)=>{if(n&&n-1<i)tr.lastElementChild.innerHTML+=` · <a href="${hi(DATA.cal[n-1][0]+' Grand Prix',2027)}" target="_blank" rel="noopener">Highlights</a>`})};
const baseLock=lock;lock=function(id){baseLock(id);if(locked[id])toast('Picks locked in')};
let fav='';
function avatar(){if(!user)return;const a=$('auth');a.querySelectorAll('.fav').forEach(e=>e.remove());const s=document.createElement('select');s.className='fav';s.setAttribute('aria-label','Favourite driver');
s.innerHTML='<option value="">Favourite driver</option>'+Object.keys(D).map(k=>`<option value="${k}" ${k==fav?'selected':''}>${D[k].name}</option>`).join('');
s.onchange=()=>{fav=s.value;if(fb&&fb.currentUser)fb.currentUser.updateProfile({photoURL:'driver:'+fav});avatar();toast('Avatar updated')};
if(D[fav]){const b=document.createElement('span');b.className='fav badge';b.style.setProperty('--c',col('D',fav));b.textContent=fav;a.prepend(b)}a.appendChild(s)}
const baseSignIn=signIn;signIn=function(n){baseSignIn(n);const p=fb&&fb.currentUser&&fb.currentUser.photoURL||'';if(p.startsWith('driver:'))fav=p.slice(7);avatar();toast('Welcome, '+user)};
const WHY={'invalid-credential':'Wrong email or password. If you joined with Google, use the Google button.','email-already-in-use':'That email already has an account. Sign in instead.','weak-password':'Use at least 6 characters.','invalid-email':'Check the email address.','too-many-requests':'Too many tries. Wait a few minutes.','unauthorized-domain':'This web address is not authorised in Firebase.'};
fail=e=>{const t=WHY[(e.code||'').replace('auth/','')]||e.message;note(t);toast(t)};
reset=function(){if(!ready())return;const e=$('email').value.trim();if(!e)return note('Type your email first.');fb.sendPasswordResetEmail(e).then(()=>note('If that email has an account, a reset link is on its way. Check spam too.')).catch(fail)};
const J='https://api.jolpi.ca/ergast/f1/2027';
const pull=async u=>(await (await fetch(J+u)).json()).MRData;
function chip(r,named){const [n,pts]=r.split(' · '),k=Object.keys(D).find(k=>D[k].name.split(' ').pop()==n.split(' ').pop()),t=Object.keys(T).find(t=>T[t][0].startsWith(n));return (k?helmet(k)+` <span>${D[k].name}</span>`:t?teamBadge(t)+` <span>${T[t][0]}</span>`:n)+(pts?` <span>· ${pts} pts</span>`:'')}
const listBlock=(title,rows,named)=>`<h3>${title}</h3><ol>${rows.map(r=>`<li>${chip(r,named)}</li>`).join('')}</ol>`;
const showLast=(name,rows)=>$('lastRace').innerHTML=`<div class="eye">Last race</div>${listBlock(name,rows,true)}<a href="${hi(name)}" target="_blank" rel="noopener">Watch highlights</a>`;
const showTables=(label,d,c)=>$('liveDrivers').innerHTML=`<div class="eye">${label}</div>${listBlock('Drivers',d)}${listBlock('Constructors',c)}`;
showLast('Abu Dhabi Grand Prix',['Max Verstappen','Oscar Piastri','Kimi Antonelli']);
showTables('2026 final standings',['Kimi Antonelli · 442','Max Verstappen · 341','George Russell · 294'],['Mercedes · 736','Ferrari · 545','Red Bull · 485']);
const EVENTS=[['Pre-season testing, Bahrain','2027-02-24T07:00:00Z'],...DATA.cal.map(c=>[c[0]+' Grand Prix',c[1]])];
function tick(){const e=EVENTS.find(v=>new Date(v[1])>Date.now());if(!e){$('count').innerHTML='<h3>The 2027 season is under way</h3>';return}
const s=(new Date(e[1])-Date.now())/1000|0;$('count').innerHTML=`<div class="eye">Countdown to</div><h3>${e[0]}</h3><h2>${s/86400|0}d ${s%86400/3600|0}h ${s%3600/60|0}m ${s%60}s</h2><p>${new Date(e[1]).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</p>`}
async function live(){calendar();tick();
try{const r=(await pull('/last/results.json')).RaceTable.Races[0];if(r)showLast(r.raceName,r.Results.slice(0,3).map(v=>v.Driver.givenName+' '+v.Driver.familyName))}catch(e){}
try{const d=(await pull('/driverstandings.json')).StandingsTable.StandingsLists[0].DriverStandings,c=(await pull('/constructorstandings.json')).StandingsTable.StandingsLists[0].ConstructorStandings;
showTables('2027 standings',d.slice(0,3).map(v=>v.Driver.givenName+' '+v.Driver.familyName+' · '+v.points),c.slice(0,3).map(v=>v.Constructor.name+' · '+v.points))}catch(e){}}
// animated scene for the next race: images/bg/1.svg to 24.svg
document.body.insertAdjacentHTML('afterbegin','<div id="bg"><div></div></div>');
let shown=-1;
function scene(){if(shown==rnd)return;shown=rnd;const url=new URL(BG_IMAGES[rnd+1]||`images/bg/${rnd+1}.svg`,document.baseURI).href;document.documentElement.style.setProperty('--photo',`url("${url}")`)}
// move to the next race once the current one is over
setInterval(()=>{if(new Date(DATA.cal[rnd][1]).getTime()+3*36e5<Date.now()&&rnd<DATA.cal.length-1){rnd++;picks.gp=[];picks.sp=[];locked.gp=locked.sp=false;draw()}},60000);
const flagWeekend=weekend;weekend=function(){flagWeekend();scene()};
$('foot').innerHTML=`${WHATSAPP?`<a class="wa" href="${WHATSAPP}" target="_blank" rel="noopener">Join the WhatsApp group</a>`:'<button class="wa" onclick="toast(\'WhatsApp link coming soon\')">Join the WhatsApp group</button>'}<p>© ${new Date().getFullYear()} ${OWNER} · Unofficial fan project</p>`;
document.querySelector('nav').insertAdjacentHTML('afterbegin','<a href="#live">Live</a>');
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.05});document.querySelectorAll('section h2,section .grid,#cal,#table').forEach(el=>{el.classList.add('rise');o.observe(el)})}
if(user){const p=fb&&fb.currentUser&&fb.currentUser.photoURL||'';if(p.startsWith('driver:'))fav=p.slice(7);avatar()}
weekend();live();setInterval(live,300000);setInterval(tick,1000);
