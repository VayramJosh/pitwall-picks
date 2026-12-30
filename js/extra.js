const AUS='#00247d,#e4002b',CHN='#de2910,#ffde00',JPN='#bc002d,#fff',USA='#3c3b6e,#b22234',ESP='#aa151b,#f1bf00';
const FLAGS=[AUS,CHN,JPN,USA,'#d80621,#fff','#ce1126,#fff',ESP,'#ed2939,#fff','#012169,#c8102e','#fdda24,#ef3340','#477050,#ce2939','#ff6600,#21468b','#009246,#ce2b37',ESP,'#00b5e2,#3f9c35','#010066,#cc0001','#ed2939,#fff',USA,'#006847,#ce1126','#009c3b,#ffdf00',USA,'#8a1538,#fff','#00732f,#ff0000'];
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;$('toasts').appendChild(d);setTimeout(()=>d.remove(),3500)}
document.body.appendChild(Object.assign(document.createElement('div'),{id:'toasts'}));
const hi=n=>`https://www.youtube.com/results?search_query=${encodeURIComponent('Formula 1 2026 '+n+' highlights')}`;
const baseWeekend=weekend;
weekend=function(){baseWeekend();const i=rnd,[a,b]=FLAGS[i].split(','),img=BG_IMAGES[i+1];
$('next').style.background=img?`linear-gradient(#18191edd,#18191edd),url(${img}) center/cover`:`linear-gradient(135deg,${a}55,#18191e 55%,${b}33)`;
document.querySelectorAll('#cal tr').forEach((tr,n)=>{if(n&&n-1<i)tr.lastElementChild.innerHTML+=` · <a href="${hi(DATA.cal[n-1][0]+' Grand Prix')}" target="_blank" rel="noopener">Highlights</a>`})};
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
const J='https://api.jolpi.ca/ergast/f1/';
const pull=async u=>(await (await fetch(J+u)).json()).MRData;
let target=null;
async function live(){calendar();
try{const r=(await pull('2026/last/results.json')).RaceTable.Races[0];$('lastRace').innerHTML=`<h3>${r.raceName}</h3><ol>${r.Results.slice(0,5).map(x=>`<li>${x.Driver.givenName} ${x.Driver.familyName}</li>`).join('')}</ol><a href="${hi(r.raceName)}" target="_blank" rel="noopener">Watch highlights</a>`}catch(e){$('lastRace').textContent='Live results are unavailable right now.'}
try{const s=(await pull('2026/driverstandings.json')).StandingsTable.StandingsLists[0].DriverStandings;$('liveDrivers').innerHTML='<h3>Drivers</h3><ol>'+s.slice(0,5).map(x=>`<li>${x.Driver.givenName} ${x.Driver.familyName} · ${x.points}</li>`).join('')+'</ol>'}catch(e){$('liveDrivers').textContent='Live standings are unavailable right now.'}
let list=DATA.cal.map(c=>({n:c[0]+' Grand Prix',d:new Date(c[1])}));
try{list=list.concat((await pull('2027.json')).RaceTable.Races.map(r=>({n:r.raceName,d:new Date(r.date+'T'+(r.time||'12:00:00Z'))})))}catch(e){}
target=list.find(x=>x.d>Date.now())||null;tick()}
function tick(){if(!target){$('count').innerHTML='<h3>Season complete</h3><p>Next season’s dates are not available yet.</p>';return}let s=Math.max(0,(target.d-Date.now())/1000|0);const d=s/86400|0,hh=s%86400/3600|0,m=s%3600/60|0;
$('count').innerHTML=`<div class="eye">Next race weekend</div><h3>${target.n}</h3><h2>${d}d ${hh}h ${m}m ${s%60}s</h2><p>${target.d.toLocaleString([],{dateStyle:'medium',timeStyle:'short'})} · ${Intl.DateTimeFormat().resolvedOptions().timeZone}</p>`}
$('foot').innerHTML=`${WHATSAPP?`<a class="wa" href="${WHATSAPP}" target="_blank" rel="noopener">Join the WhatsApp group</a>`:'<button class="wa" onclick="toast(\'WhatsApp link coming soon\')">Join the WhatsApp group</button>'}<p>© ${new Date().getFullYear()} ${OWNER} · Unofficial fan project</p>`;
document.querySelector('nav').insertAdjacentHTML('afterbegin','<a href="#live">Live</a>');
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.05});document.querySelectorAll('section h2,section .grid,#cal,#table').forEach(el=>{el.classList.add('rise');o.observe(el)})}
if(user){const p=fb&&fb.currentUser&&fb.currentUser.photoURL||'';if(p.startsWith('driver:'))fav=p.slice(7);avatar()}
weekend();live();setInterval(live,300000);setInterval(tick,1000);
