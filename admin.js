let tab='overview',editing=null,seatBus=0;
const ALL=[];for(let r=1;r<=10;r++)for(const c of 'ABCD')ALL.push(c+r);
const clean=s=>String(s).replace(/[<>&"'`|]/g,'').trim();
const freeOf=b=>{if(!b[4]){const t=trip;trip={};const x=taken(b);trip=t;b[4]=ALL.filter(s=>!x.includes(s))}return b[4]};
function commit(msg){save('cfg',{buses:BUSES,stations:STATIONS,times:TIMES,fare:FARE,extra:EXTRA,hours:HOURS,promo:PROMO});trip=bus=ticket=null;seats=[];views.admin();toast('✅ '+msg)}
const inp=(n,v,l,t='text')=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" required ${t=='number'?'min="0"':''}></label>`;
const sel=(n,v,l,o)=>`<label>${l}<select name="${n}">${[...new Set([v,...o])].map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('')}</select></label>`;
const del=(i,l='🗑️ Delete')=>`<button type="button" data-del="${i}">${l}</button>`;
const card=(h,body,i=0)=>`<div class="card adm" style="animation-delay:${i*60}ms">${h?`<h2>${h}</h2>`:''}${body}</div>`;
function sure(el,fn){el.onclick=()=>{if(el.dataset.sure)return fn();el.dataset.sure=1;el.textContent='⚠️ Tap again to confirm';el.classList.add('shake')}}
function onForm(id,fn){app.querySelectorAll(id).forEach(f=>f.onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(f)),f)})}
const info2=m=>{const d=document.createElement('div');d.innerHTML=m.html;const dd=k=>[...d.querySelectorAll('dt')].find(x=>x.textContent.startsWith(k))?.nextElementSibling;return{d,dd}};
const panels={
overview(){const l=load('mine',[]),fb=load('feedback',null),by={};l.forEach(m=>{const d=m.k.split('|')[2];by[d]=(by[d]||0)+1});const max=Math.max(1,...Object.values(by));
 return `<div class="stats">${[['🎫','Bookings',l.length],['💺','Seats sold',l.reduce((a,m)=>a+m.seats.length,0)],['💰','Sales','₱'+l.reduce((a,m)=>a+(m.amt||0),0).toLocaleString()],['🚌','Buses',BUSES.length]].map((s,i)=>card('',`<div class="ico">${s[0]}</div><b>${s[2]}</b><br>${s[1]}`,i)).join('')}</div>`+card('📍 Bookings by destination',Object.entries(by).map(([d,n])=>`<p>${d}: ${n}<span class="meter" style="width:${n/max*100}%"></span></p>`).join('')||'<p>No bookings yet.</p>')+card('⭐ Latest feedback',`<p>${fb?fb.n+'/5 '+esc(fb.c):'None yet.'}</p>`)},
bookings(){const l=load('mine',[]);return l.map((m,i)=>{if(editing!==i)return card('🎫 '+m.ref,m.html+`<button data-edit="${i}">✏️ Edit</button> ${del(i,'🗑️ Cancel booking')}`,i);
 const [n,st,ds,dt,tm]=m.k.split('|'),x=info2(m);
 return card('✏️ '+m.ref,`<form id="bk" class="grid">${inp('name',x.dd('Passenger')?.textContent,'Passenger')}${sel('st',st,'Station',STATIONS)}${sel('ds',ds,'Destination',Object.keys(EXTRA))}${inp('dt',dt,'Date','date')}${sel('tm',tm,'Time',TIMES)}${sel('n',n,'Bus',BUSES.map(b=>b[0]))}${inp('seats',m.seats.join(', '),'Seats (e.g. A1, B1)')}${inp('amt',m.amt||0,'Total ₱','number')}<button>💾 Save</button><button type="button" data-edit="-1">Close</button></form>`)}).join('')||card('','<p>No bookings yet.</p>')},
buses(){return BUSES.map((b,i)=>card('🚌 Bus #'+b[0],`<form class="grid bf" data-i="${i}">${inp('no',b[0],'Bus number','number')}${sel('type',b[3],'Type',['Regular','Deluxe'])}${sel('stars',String(b[1]),'Star rating',['1','2','3','4','5'])}<button>💾 Save</button>${del(i)}</form>`,i)).join('')+'<button id="add">➕ Add bus</button>'},
seats(){const b=BUSES[seatBus]||BUSES[0];if(!b)return card('','<p>Add a bus first.</p>');const f=freeOf(b);
 return card('💺 Seat availability',`<label>Bus<select id="pick">${BUSES.map((x,i)=>`<option value="${i}" ${x==b?'selected':''}>#${x[0]}</option>`).join('')}</select></label><p>Tap a seat to block or open it. Open: ${f.length}/40</p><p><button id="openall">🟢 Open all</button> <button id="blockall">🔴 Block all</button></p><div class="map">${ALL.map((s,i)=>`<button class="seat ${f.includes(s)?'':'x'}" data-s="${s}">${s}</button>${i%4==1?'<span></span>':''}`).join('')}</div>`)},
fares(){return card('💰 Fares and destinations',`<form id="base" class="grid">${inp('Regular',FARE.Regular,'Regular base fare ₱','number')}${inp('Deluxe',FARE.Deluxe,'Deluxe base fare ₱','number')}<button>💾 Save base fares</button></form>`)+Object.keys(EXTRA).map((d,i)=>card('📍 '+d,`<form class="grid df" data-d="${d}">${inp('extra',EXTRA[d],'Added fare ₱','number')}${inp('hours',HOURS[d],'Travel hours','number')}<button>💾 Save</button>${del(d)}</form>`,i)).join('')+card('➕ New destination',`<form id="nd" class="grid">${inp('name','','Name')}${inp('extra',0,'Added fare ₱','number')}${inp('hours',3,'Travel hours','number')}<button>➕ Add</button></form>`)},
schedules(){return [['🕒 Departure times',TIMES,'e.g. 4:00 PM'],['🏢 Stations',STATIONS,'Station name']].map(([t,a,ph],k)=>card(t,a.map((v,i)=>`<p class="row"><b>${v}</b>${del(k+':'+i)}</p>`).join('')+`<form class="grid af" data-k="${k}"><input name="v" placeholder="${ph}" aria-label="${ph}" required><button>➕ Add</button></form>`,k)).join('')},
settings(){return card('🏷️ Promo and About',`<form id="pr">${inp('code',PROMO.code,'Promo code (10% off)')}${inp('about',PROMO.about,'About text')}<p><button>💾 Save</button></p></form>`)+card('♻️ Reset',`<p>Restore the original buses, fares and schedules. Bookings are kept.</p><button id="reset">♻️ Reset settings</button>`)}
};
views.admin=()=>{
 if(!isAdmin){app.innerHTML=`<form class="card adm login"><div class="ico">🔐</div><h2>Admin login</h2><label>👤 Username<input name="user" required></label><label>🔑 Password<input name="pw" type="password" required></label><p role="alert" id="err"></p><button class="go">Log in</button></form>`;
  onForm('form',(v,f)=>{if(v.user=='admin'&&v.pw=='admin123'){isAdmin=true;views.admin()}else{$('#err').textContent='Wrong username or password.';f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}});return}
 app.innerHTML=`<h1>🛠️ Admin panel</h1><div class="tabs">${Object.entries({overview:'📊',stats:'📈',bookings:'🎫',buses:'🚌',seats:'💺',fares:'💰',schedules:'🕒',settings:'⚙️',users:'👥'}).map(([k,i])=>`<button data-tab="${k}" aria-pressed="${k==tab}">${i} ${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}<button id="out">🚪 Log out</button></div>${panels[tab]()}`;
 const all=(s,fn)=>app.querySelectorAll(s).forEach(fn);
 all('[data-tab]',e=>e.onclick=()=>{tab=e.dataset.tab;editing=null;views.admin()});
 $('#out').onclick=()=>{isAdmin=false;views.admin()};
 all('[data-edit]',e=>e.onclick=()=>{editing=+e.dataset.edit<0?null:+e.dataset.edit;views.admin()});
 all('[data-del]',e=>sure(e,()=>{const v=e.dataset.del;
  if(tab=='bookings'){const l=load('mine',[]),[m]=l.splice(+v,1);booked[m.k]=(booked[m.k]||[]).filter(s=>!m.seats.includes(s));save('booked',booked);save('mine',l);editing=null;views.admin();return toast('Booking cancelled')}
  if(tab=='buses')BUSES.splice(+v,1);
  if(tab=='fares'){if(Object.keys(EXTRA).length<2)return toast('Keep at least one destination');delete EXTRA[v];delete HOURS[v]}
  if(tab=='schedules'){const [k,i]=v.split(':'),a=[TIMES,STATIONS][k];if(a.length<2)return toast('Keep at least one');a.splice(+i,1)}
  commit('Deleted')}));
 onForm('#bk',v=>{const l=load('mine',[]),m=l[editing],b=BUSES.find(x=>x[0]==v.n),list=[...new Set(v.seats.toUpperCase().split(/[ ,]+/).filter(Boolean))];
  const k=[v.n,v.st,v.ds,v.dt,v.tm].join('|'),old=(booked[m.k]||[]).filter(s=>!m.seats.includes(s)),sold=k==m.k?old:booked[k]||[];
  if(!b)return toast('Choose an existing bus');
  if(!list.length||list.some(s=>!freeOf(b).includes(s)||sold.includes(s)))return toast('⚠️ Some seats are not available');
  booked[m.k]=old;booked[k]=[...(booked[k]||[]),...list];
  const x=info2(m),set=(key,val)=>{const d=x.dd(key);if(d)d.textContent=val};
  set('Passenger',clean(v.name));set('Route',v.st+' to '+v.ds);set('Departure',v.dt+', '+v.tm);set('Bus','#'+v.n+' '+b[3]);set('Seats',list.join(', '));set('Total','₱'+(+v.amt).toLocaleString());set('Travel','About '+HOURS[v.ds]+' hours');
  Object.assign(m,{k,seats:list,date:v.dt,amt:+v.amt,html:x.d.innerHTML});save('booked',booked);save('mine',l);editing=null;views.admin();toast('✅ Booking updated')});
 onForm('.bf',(v,f)=>{const i=+f.dataset.i,b=BUSES[i];if(BUSES.some((x,j)=>j!=i&&x[0]==v.no))return toast('That bus number is taken');freeOf(b);b[0]=v.no;b[1]=+v.stars;b[3]=v.type;commit('Bus saved')});
 if($('#add'))$('#add').onclick=()=>{let n=1000;while(BUSES.some(b=>b[0]==n))n++;BUSES.push([String(n),3,40,'Regular',[...ALL]]);commit('Bus added')};
 if($('#pick')){const b=BUSES[seatBus]||BUSES[0],set=a=>{b[4]=a;commit('Seats saved')};$('#pick').onchange=e=>{seatBus=+e.target.value;views.admin()};
  all('.map [data-s]',e=>e.onclick=()=>{const s=e.dataset.s;set(b[4].includes(s)?b[4].filter(x=>x!=s):[...b[4],s])});$('#openall').onclick=()=>set([...ALL]);sure($('#blockall'),()=>set([]))}
 onForm('#base',v=>{FARE.Regular=+v.Regular;FARE.Deluxe=+v.Deluxe;commit('Fares saved')});
 onForm('.df',(v,f)=>{EXTRA[f.dataset.d]=+v.extra;HOURS[f.dataset.d]=+v.hours;commit('Destination saved')});
 onForm('#nd',v=>{const n=clean(v.name);if(!n)return toast('Enter a name');EXTRA[n]=+v.extra;HOURS[n]=+v.hours;commit('Destination added')});
 onForm('.af',(v,f)=>{const a=[TIMES,STATIONS][f.dataset.k],x=clean(v.v);if(!x||a.includes(x))return toast('Enter a new value');a.push(x);commit('Added')});
 onForm('#pr',v=>{PROMO.code=clean(v.code).toUpperCase();PROMO.about=clean(v.about);commit('Saved')});
 if($('#reset'))sure($('#reset'),()=>{save('cfg',null);location.reload()});
};
const tally=(a,key,val=()=>1)=>a.reduce((o,x)=>(o[key(x)]=(o[key(x)]||0)+val(x),o),{});
const rank=(o,n=7)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n);
const COL=['#0f7a58','#c9a45c','#4f7ab8','#b4544c','#7b62a3','#3d9970','#d9822b'];
let plots=[],charts=[];
const lib=document.createElement('script');lib.src='https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';
lib.onload=()=>{if(isAdmin&&tab=='stats'&&location.hash=='#admin')views.admin()};document.head.append(lib);
panels.stats=()=>{const l=load('mine',[]);plots=[];if(!l.length)return card('📈 Statistics','<p>No bookings yet.</p><button id="seed">➕ Add sample data</button>');
 const part=i=>m=>m.k.split('|')[i],peso=v=>'₱'+Math.round(v).toLocaleString(),sales=l.reduce((a,m)=>a+(m.amt||0),0),seatN=l.reduce((a,m)=>a+m.seats.length,0);
 const add=(title,type,e,o={})=>{plots.push({type,labels:e.map(x=>x[0]),values:e.map(x=>x[1]),...o});
  const all=o.money?sales:l.length,f=v=>o.money?peso(v):v+(v==1?' booking':' bookings'),pc=v=>all?(v/all*100).toFixed(1)+'%':'0%';
  const vals=e.map(x=>x[1]),hi=Math.max(...vals),lo=Math.min(...vals),names=v=>esc(e.filter(x=>x[1]==v).map(x=>x[0]).join(', '));
  const note=`<p><b>Highest:</b> ${names(hi)}: ${f(hi)} (${pc(hi)} of ${o.money?'all sales':'all bookings'}).<br><b>Lowest shown:</b> ${names(lo)}: ${f(lo)} (${pc(lo)}).</p><details><summary>Exact figures</summary><table class="fares"><tr><th>Item</th><th>${o.money?'Sales':'Bookings'}</th><th>Share</th></tr>${e.map(x=>`<tr><th>${esc(x[0])}</th><td>${o.money?peso(x[1]):x[1]}</td><td>${pc(x[1])}</td></tr>`).join('')}</table></details>`;
  return card(title,`<div style="position:relative;height:280px"><canvas aria-label="${title}" role="img"></canvas></div>${note}`,plots.length)};
 const days=tally(l,m=>new Date(part(3)(m)).getUTCDay());
 return `<p><button id="seed">➕ Add sample data</button> <button id="unseed">🗑️ Remove sample data</button></p><p class="big">Includes ${l.filter(m=>m.ref.startsWith('SAMPLE')).length} sample bookings out of ${l.length}.</p><div class="stats">${[['Total sales',peso(sales)],['Bookings',l.length],['Seats sold',seatN],['Average sale',peso(sales/l.length)],['Top destination',rank(tally(l,part(2)))[0][0]],['Top station',rank(tally(l,part(1)))[0][0]]].map((x,i)=>card('',`<small>${x[0]}</small><br><b>${esc(x[1])}</b>`,i)).join('')}</div>`
 +add('Sales by travel date','line',Object.entries(tally(l,part(3),m=>m.amt||0)).sort().slice(-14),{money:true})
 +add('Most picked destinations','bar',rank(tally(l,part(2))),{side:true})
 +add('Departure stations','doughnut',rank(tally(l,part(1))))
 +add('Popular routes','bar',rank(tally(l,m=>part(1)(m)+' → '+part(2)(m)),5),{side:true})
 +add('Bookings by travel day','bar',['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>[d,days[i]||0]))
 +add('Departure times','bar',rank(tally(l,part(4))))
 +add('Bus types','doughnut',rank(tally(l,m=>info2(m).dd('Bus')?.textContent.split(' ')[1]||'Unknown')))
 +add('Sales by destination','bar',rank(tally(l,part(2),m=>m.amt||0)),{money:true,side:true})};
function draw(){charts.forEach(c=>c.destroy());charts=[];if(tab!='stats'||!plots.length)return;
 const cv=app.querySelectorAll('canvas');if(!window.Chart){cv.forEach(c=>c.parentNode.innerHTML='<p>Graph is loading. It needs an internet connection.</p>');return}
 const ink=getComputedStyle(app.querySelector('.card')).color;Chart.defaults.color=ink;Chart.defaults.font.family='Manrope, sans-serif';Chart.defaults.borderColor='#8884';
 charts=plots.map((p,i)=>{const pie=p.type=='doughnut',ln=p.type=='line',show=v=>(p.money?'₱':'')+v.toLocaleString(),axis={beginAtZero:true,ticks:{precision:0,callback:show}};
  return new Chart(cv[i],{type:p.type,data:{labels:p.labels,datasets:[{data:p.values,label:p.money?'Sales':'Bookings',backgroundColor:pie?COL:ln?'#c9a45c33':'#0f7a58',borderColor:ln?'#c9a45c':'#0000',borderWidth:ln?3:0,borderRadius:pie?0:6,maxBarThickness:42,fill:ln,tension:.3,pointRadius:4}]},
   options:{maintainAspectRatio:false,indexAxis:p.side?'y':'x',animation:matchMedia('(prefers-reduced-motion:reduce)').matches?false:{duration:900},cutout:pie?'68%':undefined,
    plugins:{legend:{display:pie,position:'bottom'},tooltip:{callbacks:{label:c=>' '+c.dataset.label+': '+show(c.raw)}}},
    scales:pie?{}:p.side?{x:axis,y:{grid:{display:false}}}:{y:axis,x:{grid:{display:false}}}}})})}
const baseAdmin=views.admin;views.admin=()=>{baseAdmin();if(isAdmin)draw()};
function removeSamples(){const l=load('mine',[]);for(const m of l)if(m.ref.startsWith('SAMPLE'))booked[m.k]=(booked[m.k]||[]).filter(x=>!m.seats.includes(x));
 save('booked',booked);save('mine',l.filter(m=>!m.ref.startsWith('SAMPLE')));save('users',load('users',[]).filter(u=>!u.sample));save('seeded',1)}
async function addSamples(){removeSamples();
 const names=['Ana Reyes','Ben Santos','Carla Cruz','Diego Ramos','Ella Garcia','Felix Mendoza','Gina Torres','Hugo Flores'];
 const hx=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const users=load('users',[]),mine=load('mine',[]),now=Date.now();
 for(const [i,name] of names.entries()){const email=name.split(' ')[0].toLowerCase()+'@example.com';if(!users.some(u=>u.email==email))users.push({name,email,phone:'0900000000'+i,salt:'s'+i,pw:await hx('s'+i+'sample123'),joined:today,sample:true})}
 const dests=['Baguio','Baguio','Baguio','La Union','La Union','Batangas','Legazpi','Vigan','Tagaytay','Naga'].filter(d=>d in EXTRA),ds=dests.length?dests:Object.keys(EXTRA);
 for(let i=0;i<30&&BUSES.length;i++){const b=BUSES[i%BUSES.length],st=STATIONS[[0,0,0,1,2,2,3,4][i%8]%STATIONS.length],d=ds[(i*7)%ds.length],tm=TIMES[[0,0,1,2,3,0,1][i%7]%TIMES.length],dt=new Date(now+((i*5)%17-6)*864e5).toISOString().slice(0,10),who=names[(i*3)%8];
  const k=[b[0],st,d,dt,tm].join('|'),list=freeOf(b).filter(x=>!(booked[k]||[]).includes(x)).slice(0,1+i%3);if(!list.length)continue;
  const amt=(FARE[b[3]]+EXTRA[d])*list.length;booked[k]=[...(booked[k]||[]),...list];
  const rows=[['Passenger',who],['Route',st+' to '+d],['Departure',dt+', '+tm],['Bus','#'+b[0]+' '+b[3]],['Seats',list.join(', ')],['Travel time (estimate)','About '+HOURS[d]+' hours'],['Total (sample fare)','₱'+amt.toLocaleString()]];
  mine.push({ref:'SAMPLE-'+(i+1),user:who.split(' ')[0].toLowerCase()+'@example.com',k,seats:list,date:dt,amt,html:'<dl>'+rows.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')+'</dl>'})}
 save('users',users);save('mine',mine);save('booked',booked);save('seeded',1)}
const chartAdmin=views.admin;views.admin=()=>{chartAdmin();
 if($('#seed'))$('#seed').onclick=async()=>{await addSamples();views.admin();toast('Sample data added')};
 if($('#unseed'))sure($('#unseed'),()=>{removeSamples();views.admin();toast('Sample data removed')})};
document.head.insertAdjacentHTML('beforeend','<style>.card[hidden]{display:none}.row-card{padding:12px 18px!important;margin-bottom:8px!important;animation:none!important}.row-card>h2{cursor:pointer;margin:0;font-size:17px;display:flex;justify-content:space-between;gap:12px}.row-card>h2 small{font:600 13px Manrope,sans-serif;opacity:.7;text-align:right}.row-card>h2:after{content:"▾"}.row-card.shut>:not(h2){display:none}.row-card.shut>h2:after{content:"▸"}.pager{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin:10px 0}.finder{margin-bottom:10px}</style>');
const PER=8,pages={};
function compact(id,cards){if(!cards.length)return;const st=pages[id]??={p:0,q:''};
 cards.forEach(c=>{const h=c.querySelector('h2');if(!h)return;c.classList.add('row-card');if(!c.querySelector('#bk'))c.classList.add('shut');
  const dd=k=>[...c.querySelectorAll('dt')].find(x=>x.textContent==k)?.nextElementSibling.textContent,sum=[dd('Passenger'),dd('Route'),dd('Departure')].filter(Boolean).join(' · ')||(id=='users'?c.querySelector('p')?.firstChild.textContent:'');
  if(sum){const t=document.createElement('small');t.textContent=sum;h.append(t)}
  h.tabIndex=0;h.onclick=()=>c.classList.toggle('shut');h.onkeydown=e=>{if(e.key=='Enter')h.onclick()}});
 cards[0].insertAdjacentHTML('beforebegin',`<input class="finder" type="search" placeholder="🔍 Search ${cards.length} records" aria-label="Search records">`);
 cards.at(-1).insertAdjacentHTML('afterend','<div class="pager"><button data-go="-1">‹ Previous</button><span></span><button data-go="1">Next ›</button></div>');
 const find=app.querySelector('.finder'),pager=app.querySelector('.pager'),[prev,next]=pager.querySelectorAll('button');find.value=st.q;
 const show=()=>{const hit=cards.filter(c=>c.textContent.toLowerCase().includes(st.q.toLowerCase())),n=Math.max(1,Math.ceil(hit.length/PER));st.p=Math.min(Math.max(st.p,0),n-1);
  cards.forEach(c=>c.hidden=true);hit.slice(st.p*PER,st.p*PER+PER).forEach(c=>c.hidden=false);
  pager.querySelector('span').textContent=`Page ${st.p+1} of ${n} (${hit.length} found)`;prev.disabled=!st.p;next.disabled=st.p==n-1};
 find.oninput=()=>{st.q=find.value;st.p=0;show()};
 [prev,next].forEach(b=>b.onclick=()=>{st.p+=+b.dataset.go;show();find.scrollIntoView({block:'nearest'})});
 const open=cards.findIndex(c=>c.querySelector('#bk'));if(open>=0){st.q=find.value='';st.p=Math.floor(open/PER)}show()}
const listAdmin=views.admin;views.admin=()=>{listAdmin();if(!isAdmin)return;
 if(['bookings','users','buses'].includes(tab))compact(tab,[...app.querySelectorAll('.card.adm')]);
 if(tab=='fares')compact('fares',[...app.querySelectorAll('.card.adm')].filter(c=>c.querySelector('.df')))};
const myBookings=views.bookings;views.bookings=()=>{myBookings();app.querySelector('#find')?.remove();app.querySelectorAll('br').forEach(b=>b.remove());compact('mine',[...app.querySelectorAll('.ticket')])};
route();
if(!load('seeded',0))addSamples().then(()=>{if(location.hash=='#admin')views.admin()});
