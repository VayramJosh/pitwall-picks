const CARDS={con:['Constructor championship','T',['Constructor champion','Second in championship','Third in championship','Biggest surprise','Biggest flop']],drv:['Driver championship','D',['Driver champion','Second in championship','Third in championship','Biggest surprise','Biggest flop']],gp:['Your five calls','D',['Winner · 25 pts','Second place · 18 pts','Third place · 15 pts','Pole position · 10 pts','Fastest lap · 5 pts']]};
const picks={con:[],drv:[],gp:[]},locked={};let user='',scored=null;
const $=id=>document.getElementById(id),go=id=>$(id).scrollIntoView();
function face(type,k){const t=T[type=='T'?k:D[k].team],img=type=='T'?LOGOS[k]:FACES[k];const short=type=='T'?k:D[k].name.split(' ')[1].slice(0,3).toUpperCase();
return `<span class="badge">${img?`<img src="${img}" alt="">`:short}</span><span>${type=='T'?t[0]:D[k].name+'<br><small>'+t[0]+'</small>'}</span>${type=='D'?`<span class="num" style="font-family:'${t[2]}'">${k}</span>`:''}`}
const col=(type,k)=>k?T[type=='T'?k:D[k].team][1]:'#444';
const clash=(id,i,j)=>i!=j&&(id=='con'||id=='drv'||(i<3&&j<3));
function openMenu(id,i,btn){const old=btn.parentNode.querySelector('.menu');document.querySelectorAll('.menu').forEach(m=>m.remove());if(old)return;const type=CARDS[id][1],m=document.createElement('div');m.className='menu';
(type=='T'?Object.keys(T):Object.keys(D).sort((a,b)=>D[a].team.localeCompare(D[b].team))).filter(k=>!picks[id].some((v,j)=>v==k&&clash(id,i,j))).forEach(k=>{const o=document.createElement('button');o.className='opt';o.style.setProperty('--c',col(type,k));o.innerHTML=face(type,k);o.onclick=()=>{picks[id][i]=k;draw()};m.appendChild(o)});btn.parentNode.appendChild(m)}
function lock(id){const p=picks[id],say=t=>$('m_'+id).textContent=t;if(!user)return say('Sign in first (top of the page).');if(p.filter(Boolean).length<5)return say('Make all five picks first.');
if(p.some((v,i)=>p.some((w,j)=>v==w&&clash(id,i,j))))return say('That pick is used twice.');locked[id]=true;draw()}
const clean=s=>s.replace(/[<>&"]/g,'').slice(0,20);
function signIn(name){user=clean(name);$('auth').innerHTML=`Signed in as <b>${user}</b> <button class="alt" onclick="signOut()">Sign out</button>`;table()}
function askName(suggest){$('auth').innerHTML=`<input id="un" value="${clean(suggest)}" placeholder="Choose a username"><button onclick="if($('un').value.trim())signIn($('un').value.trim())">Save</button>`}
function enter(n){if(!clean(n).trim())return;signIn(n.trim());$('gate').style.display='none'}
let fb=null,signup=false;
const note=t=>$('msg').textContent=t;
function ready(){if(!fb)note('Sign-in is not set up yet. Continue as guest for now.');return fb}
function fail(e){note(e.message.replace('Firebase: ',''))}
function initAuth(){if(!FIREBASE.apiKey||!window.firebase)return;firebase.initializeApp(FIREBASE);fb=firebase.auth();fb.onAuthStateChanged(u=>{if(!u)return;const ask=()=>{view(1);$('authbox').hidden=true;$('namebox').hidden=false;$('gname').value=clean((u.displayName||'').split(' ')[0])};firebase.firestore().collection('players').doc(u.uid).get().then(d=>d.exists?enter(d.data().name):ask()).catch(ask)})}
function social(id){if(!ready())return;const p=id=='google.com'?new firebase.auth.GoogleAuthProvider():new firebase.auth.OAuthProvider(id);fb.signInWithPopup(p).catch(fail)}
function emailAuth(){if(!ready())return;const e=$('email').value,p=$('pass').value;(signup?fb.createUserWithEmailAndPassword(e,p):fb.signInWithEmailAndPassword(e,p)).catch(fail)}
function reset(){if(!ready())return;const e=$('email').value;if(!e)return note('Type your email first.');fb.sendPasswordResetEmail(e).then(()=>note('Check your email for a reset link.')).catch(fail)}
function swapMode(){signup=!signup;$('go').textContent=signup?'Sign up':'Sign in';$('swap').textContent=signup?'Sign in':'Sign up';$('ask').textContent=signup?'Already have an account?':"Don't have an account?";note('')}
function saveName(){const n=clean($('gname').value).trim();if(n)fb.currentUser.updateProfile({displayName:n}).then(()=>enter(n))}
function signOut(){(fb?fb.signOut():Promise.resolve()).then(()=>location.reload())}
const TEST=3,done=[];let rnd=0,tab='gp';picks.sp=[];CARDS.sp=['Sprint calls (half points)','D',CARDS.gp[2].map(l=>l.replace('25','12.5').replace('18','9').replace('15','7.5').replace('10','5').replace(' 5 pts',' 2.5 pts'))];
const when=d=>new Date(d).toLocaleString('en-GB', {timeZoneName:'short',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const map=(i,w)=>`<svg viewBox="0 0 240 130" width="${w}"><path d="${DATA.maps[i]}" fill="none" stroke="#ed1c24" stroke-width="3" stroke-linejoin="round"/></svg>`;
const V=[25,18,15,12,10,8,6,4,2,1],SV=[8,7,6,5,4,3,2,1];
function champ(){const d={},t={};Object.keys(D).forEach(n=>d[n]=0);Object.keys(T).forEach(k=>t[k]=0);done.forEach(w=>[[w.gp,V],[w.sp,SV]].forEach(([r,v])=>r&&v.forEach((pt,i)=>{const n=r.order[i];if(D[n]){d[n]+=pt;t[D[n].team]+=pt}})));
const rank=(o,prev)=>Object.keys(o).sort((a,b)=>o[b]-o[a]||prev.indexOf(a)-prev.indexOf(b));return {d,t,dr:rank(d,PREV.D),tr:rank(t,PREV.T)}}
function seasonPts(p,now,prev){const gain=k=>prev.indexOf(k)-now.indexOf(k),g=now.map(gain),max=Math.max(...g),min=Math.min(...g);return [25,18,15].reduce((s,v,i)=>s+(p[i]==now[i]?v:0),0)+(p[3]&&gain(p[3])==max?10:0)+(p[4]&&gain(p[4])==min?10:0)}
function points(p,res){let pts=0,perfect=0;for(let i=0;i<3;i++){const at=res.order.slice(0,3).indexOf(p[i]);if(at==i){pts+=V[i];perfect++}else if(at>-1)pts+=V[at]/2}if(p[3]==res.pole){pts+=10;perfect++}if(res.fl&&p[4]==res.fl){pts+=5;perfect++}return {pts,perfect}}
const botPick=(b,r)=>[0,1,2,3,4].map(i=>FAV[(b+r+i*(i<3?1:2))%FAV.length]);
function table(){const c=champ(),sp=b=>done.length?seasonPts(b[0],c.tr,PREV.T)+seasonPts(b[1],c.dr,PREV.D):0;
const rows=[].map((n,b)=>({n,pts:0,perfect:0,wins:0,s:sp(BS[b]),b}));if(user)rows.push({n:user,me:1,pts:0,perfect:0,wins:0,s:sp([picks.con,picks.drv])});
done.forEach((w,r)=>{const got=rows.map(p=>{let pts=0;['gp','sp'].forEach(k=>{if(!w[k])return;const x=points(p.me?w.mine[k]:botPick(p.b,r),w[k]),m=k=='sp'?.5:1;pts+=x.pts*m;p.perfect+=x.perfect});p.pts+=pts;return pts});const best=Math.max(...got);rows.forEach((p,i)=>{if(got[i]==best&&best>0)p.wins++})});
rows.sort((a,b)=>b.pts-a.pts);$('table').innerHTML='<tr><th>Pos</th><th>Player</th><th>Race wins</th><th>Perfect picks</th><th>Points</th><th>Season (provisional)</th></tr>'+rows.map((r,i)=>`<tr class="${r.me?'me':''}"><td>${i+1}</td><td>${r.n}</td><td>${r.wins}</td><td>${r.perfect}</td><td><b>${r.pts}</b></td><td>${r.s}</td></tr>`).join('');
const list=(title,keys,pts,name)=>`<div class="box"><h3>${title}</h3><table>${keys.slice(0,10).map((k,i)=>`<tr style="border-left:4px solid ${col(name,k)}"><td>${i+1}</td><td>${name=='T'?teamBadge(k)+' '+T[k][0]:helmet(k)+' '+D[k].name}</td><td>${pts[k]}</td></tr>`).join('')}</table></div>`;
$('f1').innerHTML=done.length?list("Drivers' championship",c.dr,c.d,'D')+list("Constructors' championship",c.tr,c.t,'T'):''}
function weekend(){const [n,d,s]=DATA.cal[rnd],over=false;$('next').innerHTML=`<div class="eye">Next up · round ${rnd+1} of ${DATA.cal.length}</div>${map(rnd,'100%')}<h3>${n} Grand Prix</h3><p>${when(d)}${s?' · sprint weekend':''}</p>`;
$('rname').textContent=`Round ${rnd+1}: ${n} Grand Prix`;if(!s||over)tab='gp';
$('tabs').innerHTML=['gp','sp'].map(k=>`<button class="${tab==k?'':'alt'}" ${k=='sp'&&!s?'disabled':''} onclick="tab='${k}';draw()">${k=='gp'?'Grand Prix':'Sprint'}</button> `).join('');
$('cal').innerHTML='<div style="overflow:auto"><table><tr><th>Round</th><th>Track</th><th>Grand Prix</th><th>Race time</th><th>Status</th></tr>'+DATA.cal.map(([n,d],i)=>`<tr class="${i==rnd?'me':''}"><td>${i+1}</td><td>${map(i,80)}</td><td>${n}</td><td>${when(d)}</td><td>${i<rnd?'Done':i==rnd?'Next':'Upcoming'}</td></tr>`).join('')+'</table></div>'}
function draw(){for(const [id,[title,type,labels]] of Object.entries(CARDS)){let host=id=='gp'||id=='sp'?$('c_race'):$('c_'+id);if(id=='gp'||id=='sp'){if(id!=tab)continue;if(!host)host=$('raceCard').appendChild(Object.assign(document.createElement('div'),{id:'c_race'}))}else if(!host)host=$('cards').appendChild(Object.assign(document.createElement('div'),{id:'c_'+id}));
host.innerHTML=`<div class="box"><h3>${title}</h3><div class="grid">${labels.map((l,i)=>{const k=picks[id][i];return `<div class="box"><h3>${l}</h3><div class="dd" style="--c:${col(type,k)}"><button ${locked[id]?'disabled':''} onclick="openMenu('${id}',${i},this)">${k?face(type,k):'Choose a '+(type=='T'?'constructor':'driver')} ▾</button></div></div>`}).join('')}</div><button onclick="lock('${id}')" ${locked[id]?'disabled':''}>${locked[id]?'Locked in':'Lock in picks ↗'}</button> <span id="m_${id}"></span></div>`}weekend();table()}
const API='https://api.jolpi.ca/ergast/f1/2026';
const get=async u=>(await (await fetch(API+u)).json()).MRData.RaceTable.Races[0];
async function result(k){const s=SAVED[rnd][k];try{const r=await get(`/${rnd+1}/${k=='gp'?'results':'sprint'}.json`),rs=r.Results||r.SprintResults,q=k=='gp'?(await get(`/${rnd+1}/qualifying.json`)).QualifyingResults[0].number:s.pole;return {order:rs.map(x=>x.number),pole:q,fl:rs.find(x=>x.FastestLap?.rank=='1')?.number,live:1}}catch(e){return {...s,order:s.order.split(' ')}}}
let busy=false;
async function score(){const say=t=>$('result').textContent=t,keys=DATA.cal[rnd][2]?['gp','sp']:['gp'];if(busy)return;if(rnd>=TEST)return say('The three-race test is finished.');
if(!(locked.con&&locked.drv&&keys.every(k=>locked[k])))return say('Lock the season cards and '+(keys[1]?'both the Sprint and Grand Prix cards':'the race card')+' first.');
busy=true;say('Fetching…');const w={mine:{gp:[...picks.gp],sp:[...picks.sp]}};for(const k of keys)w[k]=await result(k);done.push(w);
const g=w.gp,n=x=>D[x]?.name||x;say(`Round ${rnd+1} (${g.live?'live API':'saved result'}): 1 ${n(g.order[0])}, 2 ${n(g.order[1])}, 3 ${n(g.order[2])}. Pole ${n(g.pole)}. Fastest lap ${n(g.fl)}.`);
rnd++;picks.gp=[];picks.sp=[];locked.gp=locked.sp=false;tab='gp';busy=false;draw();go('standings')}
async function calendar(){try{const r=(await (await fetch('https://raw.githubusercontent.com/sportstimes/f1/main/_db/f1/2027.json')).json()).races;if(r.length==DATA.cal.length){DATA.cal=r.map(x=>[x.name,x.sessions.gp,+('sprint' in x.sessions)]);weekend()}}catch(e){}}
{const n=DATA.cal.findIndex(c=>new Date(c[1]).getTime()+3*36e5>Date.now());rnd=n<0?DATA.cal.length-1:n}
initAuth();draw();calendar();
function view(n){$('land').hidden=!!n;$('login').hidden=!n;$('gate').scrollTop=0}
function helmet(k){const t=T[D[k].team],n=D[k].name;return `<span class="helm" title="${n}" role="img" aria-label="${n}, number ${k}"><svg viewBox="0 0 48 40"><path d="M4 28C3 12 13 3 26 3s19 9 19 21v8q0 5-6 5H14Q5 36 4 28z" fill="${t[1]}"/><path d="M23 14h21l1 10H29q-7 0-6-10z" fill="#111" stroke="#fff" stroke-width="1.5"/><path d="M8 17q8-11 22-10" fill="none" stroke="#fff" stroke-width="3"/></svg><b style="font-family:'${t[2]}';color:${t[1]}">${k}</b></span>`}
const driverNum=k=>`<b class="dnum" style="color:${T[D[k].team][1]}" title="${D[k].name}">${k}</b>`;
const teamBadge=k=>`<span class="badge" style="--c:${T[k][1]}" title="${T[k][0]}" role="img" aria-label="${T[k][0]}">${k}<img class="logoimg" src="${LOGOS[k]||'images/logos/'+k+'.png'}" alt="" onerror="this.remove()"></span>`;
