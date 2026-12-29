let signup=false;
const users=()=>load('users',[]);
const me=()=>users().find(u=>u.email==load('session',''));
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
function session(email){save('session',email);const u=me();save('me',u?{name:u.name,email:u.email,phone:u.phone}:{});trip=bus=ticket=null;seats=[]}
views.account=()=>{const u=me();
 if(u){app.innerHTML=`<div class="card adm login"><div class="ico">👤</div><h2>Hello, ${esc(u.name)}</h2><p>${esc(u.email)}<br>${esc(u.phone)}</p><a href="#register"><button class="go">Book a trip</button></a><button id="logout">🚪 Log out</button></div>`;$('#logout').onclick=()=>{session('');route()};return}
 app.innerHTML=`<form class="card adm login"><div class="ico">${signup?'📝':'🔐'}</div><h2>${signup?'Create account':'Passenger login'}</h2>${signup?inp('name','','Full name')+inp('phone','','Phone number','tel'):''}${inp('email','','Email','email')}<label>Password<input name="pw" type="password" minlength="6" required></label><p role="alert" id="err"></p><button class="go">${signup?'Sign up':'Log in'}</button><button type="button" id="swap">${signup?'I already have an account':'Create an account'}</button></form>`;
 $('#swap').onclick=()=>{signup=!signup;views.account()};
 $('form').onsubmit=async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),email=v.email.trim().toLowerCase(),list=users(),found=list.find(x=>x.email==email);
  const fail=m=>{$('#err').textContent=m;f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')};
  if(signup){if(found)return fail('That email already has an account.');
   const salt=String(Math.random()).slice(2);
   list.push({name:clean(v.name),phone:clean(v.phone),email,salt,pw:await hash(salt+v.pw),joined:today});save('users',list)}
  else if(!found||found.pw!=await hash(found.salt+v.pw))return fail('Wrong email or password.');
  session(email);toast('👋 Welcome');location.hash='register'}};
let userSort='new';
const salted=async pw=>{const salt=String(Math.random()).slice(2);return{salt,pw:await hash(salt+pw)}};
const stat=u=>{const m=load('mine',[]).filter(x=>x.user==u.email),by={};m.forEach(x=>{const d=x.k.split('|')[2];by[d]=(by[d]||0)+1});
 return{m,spent:m.reduce((a,x)=>a+(x.amt||0),0),seats:m.reduce((a,x)=>a+x.seats.length,0),fav:Object.keys(by).sort((x,y)=>by[y]-by[x])[0]||'None yet'}};
panels.users=()=>{const l=users().map((u,i)=>({u,i,...stat(u)})),week=new Date(Date.now()-7*864e5).toISOString().slice(0,10);
 l.sort({new:(a,b)=>b.u.joined.localeCompare(a.u.joined)||b.i-a.i,name:(a,b)=>a.u.name.localeCompare(b.u.name),spent:(a,b)=>b.spent-a.spent,trips:(a,b)=>b.m.length-a.m.length}[userSort]);
 const head=`<div class="stats">${[['👥 Users',l.length],['🆕 New in 7 days',l.filter(x=>x.u.joined>=week).length],['🎫 With bookings',l.filter(x=>x.m.length).length],['💰 Spent by users','₱'+l.reduce((a,x)=>a+x.spent,0).toLocaleString()]].map(x=>`<div class="card"><small>${x[0]}</small><br><b>${x[1]}</b></div>`).join('')}</div><br>
 <div class="card"><label>Sort by<select id="usort">${[['new','Newest first'],['name','Name A to Z'],['spent','Highest spending'],['trips','Most bookings']].map(o=>`<option value="${o[0]}" ${o[0]==userSort?'selected':''}>${o[1]}</option>`).join('')}</select></label><p><button id="csv">⬇️ Export CSV</button></p><details><summary><b>➕ Add a user</b></summary><form id="nu" class="grid">${inp('name','','Full name')}${inp('phone','','Phone','tel')}${inp('email','','Email','email')}<label>Password<input name="pw" type="password" minlength="6" required></label><button>Add user</button></form></details></div><br>`;
 return head+l.map(({u,i,m,spent,seats,fav})=>card('👤 '+esc(u.name),`<p>${esc(u.email)}</p><dl><dt>Phone</dt><dd>${esc(u.phone)}</dd><dt>Joined</dt><dd>${u.joined}</dd><dt>Bookings</dt><dd>${m.length}</dd><dt>Seats</dt><dd>${seats}</dd><dt>Total spent</dt><dd>₱${spent.toLocaleString()}</dd><dt>Favourite place</dt><dd>${fav}</dd></dl>
 <details><summary>Booking history</summary>${m.map(x=>{const [,st,d,dt]=x.k.split('|');return `<p>${x.ref}: ${st} → ${d}, ${dt}, seats ${x.seats.join(', ')}</p>`}).join('')||'<p>No bookings.</p>'}</details>
 <form class="grid uf" data-i="${i}">${inp('name',u.name,'Name')}${inp('phone',u.phone,'Phone')}<label>New password (optional)<input name="pw" type="password" minlength="6"></label><button>💾 Save</button><button type="button" data-u="${i}">🗑️ Delete user</button></form>`)).join('')||'<div class="card"><p>No users yet.</p></div>'};
const cell=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
const adminView=views.admin;
views.admin=()=>{adminView();
 onForm('.uf',async(v,f)=>{const l=users(),u=l[f.dataset.i];u.name=clean(v.name);u.phone=clean(v.phone);if(v.pw)Object.assign(u,await salted(v.pw));save('users',l);views.admin();toast('✅ User saved')});
 onForm('#nu',async v=>{const l=users(),email=v.email.trim().toLowerCase();if(l.some(u=>u.email==email))return toast('That email is already used');
  l.push({name:clean(v.name),phone:clean(v.phone),email,joined:today,...await salted(v.pw)});save('users',l);views.admin();toast('✅ User added')});
 if($('#usort'))$('#usort').onchange=e=>{userSort=e.target.value;views.admin()};
 if($('#csv'))$('#csv').onclick=()=>{const rows=[['Name','Email','Phone','Joined','Bookings','Seats','Spent'],...users().map(u=>{const x=stat(u);return[u.name,u.email,u.phone,u.joined,x.m.length,x.seats,x.spent]})];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\n')],{type:'text/csv'}));a.download='factorio-users.csv';a.click()};
 app.querySelectorAll('[data-u]').forEach(e=>sure(e,()=>{const l=users(),[u]=l.splice(+e.dataset.u,1);save('users',l);if(u.email==load('session',''))session('');views.admin();toast('User deleted')}))};
const baseRoute=route;
route=()=>{if(!me()&&['','#register','#bus','#seat','#payment','#ticket','#bookings'].includes(location.hash))history.replaceState(null,'','#account');baseRoute()};
route();
