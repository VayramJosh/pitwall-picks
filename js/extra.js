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
const J='https://api.jolpi.ca/ergast/f1/2027';
const pull=async u=>(await (await fetch(J+u)).json()).MRData;
const top=(title,rows)=>`<h3>${title}</h3><ol>${rows.map(r=>`<li>${r}</li>`).join('')}</ol>`;
const showLast=(name,rows)=>$('lastRace').innerHTML=`<div class="eye">Last race</div>${top(name,rows)}<a href="${hi(name)}" target="_blank" rel="noopener">Watch highlights</a>`;
const showTables=(label,d,c)=>$('liveDrivers').innerHTML=`<div class="eye">${label}</div>${top('Drivers',d)}${top('Constructors',c)}`;
showLast('Abu Dhabi Grand Prix',['Max Verstappen','Oscar Piastri','Kimi Antonelli']);
showTables('2026 final standings',['Kimi Antonelli · 442','Max Verstappen · 341','George Russell · 294'],['Mercedes · 736','Ferrari · 545','Red Bull · 485']);
const EVENTS=[['Pre-season testing, Bahrain','2027-02-24T07:00:00Z'],['Bahrain Grand Prix','2027-03-14T15:00:00Z']];
function tick(){const e=EVENTS.find(v=>new Date(v[1])>Date.now());if(!e){$('count').innerHTML='<h3>The 2027 season is under way</h3>';return}
const s=(new Date(e[1])-Date.now())/1000|0;$('count').innerHTML=`<div class="eye">Countdown to</div><h3>${e[0]}</h3><h2>${s/86400|0}d ${s%86400/3600|0}h ${s%3600/60|0}m ${s%60}s</h2><p>${new Date(e[1]).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</p>`}
async function live(){calendar();tick();
try{const r=(await pull('/last/results.json')).RaceTable.Races[0];if(r)showLast(r.raceName,r.Results.slice(0,3).map(v=>v.Driver.givenName+' '+v.Driver.familyName))}catch(e){}
try{const d=(await pull('/driverstandings.json')).StandingsTable.StandingsLists[0].DriverStandings,c=(await pull('/constructorstandings.json')).StandingsTable.StandingsLists[0].ConstructorStandings;
showTables('2027 standings',d.slice(0,3).map(v=>v.Driver.givenName+' '+v.Driver.familyName+' · '+v.points),c.slice(0,3).map(v=>v.Constructor.name+' · '+v.points))}catch(e){}}
// one scene per round: symbol, movement, caption
const SCENES='🦢 glide Black swans on Albert Park lake|🏮 rise Lanterns in Shanghai|🌸 fall Cherry blossom at Suzuka|🦩 glide Miami flamingos|🍁 fall Maple leaves in Montreal|⛵ glide Yachts in Monaco harbour|☀️ rise Barcelona sunshine|🐄 glide Cows in the Styrian hills|🌧️ fall Silverstone rain|🌲 glide The Ardennes forest|🌻 rise Hungarian sunflowers|🌷 rise Dutch tulips|🍃 fall Leaves in Monza park|💃 glide Flamenco in Madrid|🔥 rise Azerbaijan, land of fire|🌺 fall Hibiscus in Malaysia|✨ rise Singapore city lights|⭐ fall The Lone Star of Texas|🌼 fall Mexican marigolds|🎊 fall Carnival in Brazil|🎲 fall Las Vegas dice|🌙 rise Night in Qatar|🐪 glide Camels in Abu Dhabi'.split('|');
let shown=-1;
function scene(){if(shown==rnd)return;shown=rnd;const [s,m,...c]=SCENES[rnd].split(' ');let el=$('scene');if(!el){el=Object.assign(document.createElement('div'),{id:'scene'});document.querySelector('.hero').prepend(el)}
el.className=m+(rnd?'':' swans');el.innerHTML=Array.from({length:12},(_,i)=>`<i style="left:${i*8.3}%;top:${m=='glide'?55+i*7%35:0}%;animation-delay:-${i*7%12}s;animation-duration:${10+i%5*2}s;font-size:${22+i%3*10}px">${s}</i>`).join('')+`<small>${c.join(' ')}</small>`}
const flagWeekend=weekend;weekend=function(){flagWeekend();scene()};
$('foot').innerHTML=`${WHATSAPP?`<a class="wa" href="${WHATSAPP}" target="_blank" rel="noopener">Join the WhatsApp group</a>`:'<button class="wa" onclick="toast(\'WhatsApp link coming soon\')">Join the WhatsApp group</button>'}<p>© ${new Date().getFullYear()} ${OWNER} · Unofficial fan project</p>`;
document.querySelector('nav').insertAdjacentHTML('afterbegin','<a href="#live">Live</a>');
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}}),{threshold:.05});document.querySelectorAll('section h2,section .grid,#cal,#table').forEach(el=>{el.classList.add('rise');o.observe(el)})}
if(user){const p=fb&&fb.currentUser&&fb.currentUser.photoURL||'';if(p.startsWith('driver:'))fav=p.slice(7);avatar()}
weekend();live();setInterval(live,300000);setInterval(tick,1000);
