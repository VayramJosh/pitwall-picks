// shared league: picks, results and standings live in Firestore
const LOCKS=[1804865400000,1805562000000,1806643800000,1807252200000,1807948800000,1809201600000,1810931400000,1812119400000,1813417200000,1814542200000,1815228000000,1816437600000,1817042400000,1819981800000,1820671200000,1821873600000,1822482000000,1823086800000,1824325200000,1824930000000,1825439400000,1826683200000,1827855000000,1828445400000]; // picks close at qualifying (sprint qualifying on sprint weekends)
let db=null,board=null,mine=-1;
const uid=()=>fb&&fb.currentUser&&fb.currentUser.uid;
const oops=e=>{console.warn(e);toast(e.code=='permission-denied'?'Not allowed. Picks may be closed.':'Could not reach the league. Try again.')};
const blank=()=>['con','drv','gp','sp'].forEach(k=>{picks[k]=[];locked[k]=false});
lock=async function(id){const say=t=>$('m_'+id).textContent=t,p=[...picks[id]],race=id=='gp'||id=='sp',r=rnd+1;
if(!uid()||!db)return say('Sign in with Google or email to save picks.');
if(p.filter(Boolean).length<5)return say('Make all five picks first.');
if(p.some((v,i)=>p.some((w,j)=>v==w&&clash(id,i,j))))return say('That pick is used twice.');
if(Date.now()>=LOCKS[race?rnd:0])return say('Picks are closed.');
const doc=race?db.collection('picks').doc(`${r}_${uid()}_${id}`):db.collection('season').doc(`${uid()}_${id}`),data={uid:uid(),kind:id,picks:p,at:firebase.firestore.FieldValue.serverTimestamp()};
if(race)data.round=r;
try{await doc.set(data);locked[id]=true;draw();toast('Picks saved and locked')}catch(e){oops(e)}};
async function loadMine(){mine=rnd;blank();
const [a,b]=await Promise.all([db.collection('picks').where('uid','==',uid()).where('round','==',rnd+1).get(),db.collection('season').where('uid','==',uid()).get()]);
[...a.docs,...b.docs].forEach(d=>{const x=d.data();picks[x.kind]=x.picks;locked[x.kind]=true});draw()}
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const who=x=>Object.keys(D).find(k=>plain(D[k].name).endsWith(plain(x.Driver.familyName)))||x.number;
// only the admin's writes are accepted (see firestore.rules)
async function syncResults(have){for(let i=0;i<DATA.cal.length;i++){if(have[i+1]||new Date(DATA.cal[i][1]).getTime()+3*36e5>Date.now())continue;
try{const rs=(await get(`/${i+1}/results.json`)).Results,q=(await get(`/${i+1}/qualifying.json`)).QualifyingResults;
const pack=(list,pole)=>{const f=list.find(x=>x.FastestLap&&x.FastestLap.rank=='1');return {order:list.map(who),pole,fl:f?who(f):null}};
const out={gp:pack(rs,who(q[0]))};
if(DATA.cal[i][2]){const s=(await get(`/${i+1}/sprint.json`)).SprintResults;out.sp=pack(s,who(s.find(x=>x.grid=='1')||s[0]))}
await db.collection('results').doc(String(i+1)).set(out);have[i+1]=out}catch(e){return}}}
async function loadBoard(){const [pl,rs]=await Promise.all([db.collection('players').get(),db.collection('results').get()]);
const have={};rs.docs.forEach(d=>have[d.id]=d.data());await syncResults(have);
const P={};pl.docs.forEach(d=>P[d.id]={id:d.id,n:clean(d.data().name),pts:0,wins:0,perfect:0});
done.length=0;
for(const r of Object.keys(have).map(Number).sort((a,b)=>a-b)){const res=have[r];done.push(res);
const got={};(await db.collection('picks').where('round','==',r).get()).docs.forEach(d=>{const x=d.data(),p=P[x.uid];if(!p||!res[x.kind])return;const s=points(x.picks,res[x.kind]);got[x.uid]=(got[x.uid]||0)+s.pts*(x.kind=='sp'?.5:1);p.perfect+=s.perfect});
const best=Math.max(0,...Object.values(got));for(const k in got){P[k].pts+=got[k];if(best&&got[k]==best)P[k].wins++}}
if(have[DATA.cal.length]){const c=champ();(await db.collection('season').get()).docs.forEach(d=>{const x=d.data(),p=P[x.uid];if(p)p.pts+=seasonPts(x.picks,x.kind=='con'?c.tr:c.dr,x.kind=='con'?PREV.T:PREV.D)})}
board=Object.values(P).sort((a,b)=>b.pts-a.pts||b.perfect-a.perfect||a.n.localeCompare(b.n));table()}
table=function(){const t=$('table');if(!board){t.innerHTML='<tr><td>Sign in with Google or email to see the league table.</td></tr>';return}
const me=board.findIndex(p=>p.id==uid()),row=(p,i)=>`<tr class="${i==me?'me':''}"><td>${i+1}</td><td>${p.n}</td><td>${p.wins}</td><td>${p.perfect}</td><td><b>${p.pts}</b></td></tr>`;
t.innerHTML='<tr><th>Pos</th><th>Player</th><th>Race wins</th><th>Perfect picks</th><th>Points</th></tr>'+board.slice(0,50).map(row).join('')+(me>49?row(board[me],me):'')};
async function start(){if(!uid())return;try{db=db||firebase.firestore();await db.collection('players').doc(uid()).set({name:user.slice(0,20)});await loadMine();await loadBoard()}catch(e){oops(e)}}
const soloSignIn=signIn;signIn=function(n){soloSignIn(n);start()};
setInterval(()=>{if(db&&uid()&&mine!=rnd)loadMine().then(loadBoard).catch(oops)},60000);
setInterval(()=>{if(db&&uid())loadBoard().catch(oops)},600000);
table();if(user)start();
