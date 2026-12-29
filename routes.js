const HUB=[260,300],SPOTS={'Baguio':[221,188],'Batangas':[266,352],'Legazpi':[520,391],'Olongapo':[192,286],'Tagaytay':[256,331],'Cabanatuan':[257,245],'Lucena':[318,342],'Dagupan':[196,211],'Baler':[313,228],'La Union':[195,175],'Vigan':[202,116],'Naga':[468,361],'Laoag':[221,77],'Tuguegarao':[329,113]};
let pick='Baguio',start='Cubao';
views.routes=()=>{const names=Object.keys(EXTRA);if(!names.includes(pick))pick=names[0];
 const path=d=>{const [x,y]=SPOTS[d];return `M${HUB} Q${(HUB[0]+x)/2+35} ${(HUB[1]+y)/2-35} ${x},${y}`};
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches,on=SPOTS[pick];
 app.innerHTML=`<div class="card"><h2>🗺️ Our routes</h2><div class="tabs">${names.map(d=>`<button data-d="${d}" aria-pressed="${d==pick}">📍 ${d}</button>`).join('')}</div>
 <svg class="routemap" viewBox="0 0 600 520" role="img" aria-label="Schematic map of routes from Metro Manila">
 ${names.filter(d=>SPOTS[d]).map(d=>`<path d="${path(d)}" class="line ${d==pick?'on':''}"/>`).join('')}
 ${on?`<g>${still?'':`<animateMotion dur="4s" repeatCount="indefinite" path="${path(pick)}"/>`}<text text-anchor="middle" y="8" font-size="26" ${still?`x="${on[0]}"`:''}>🚌</text></g>`:''}
 ${names.filter(d=>SPOTS[d]).map(d=>{const [x,y]=SPOTS[d];return `<g data-d="${d}" class="pin"><circle cx="${x}" cy="${y}" r="10"/><title>${d}</title>${d==pick?`<text x="${x}" y="${y-18}" text-anchor="middle">${d}</text>`:''}</g>`}).join('')}
 <circle cx="${HUB[0]}" cy="${HUB[1]}" r="15" class="hub"/><text x="${HUB[0]+22}" y="${HUB[1]+22}">Metro Manila</text></svg>
 <p class="big">${STATIONS.join(' / ')} → ${pick}</p><p>About ${HOURS[pick]} hours. Regular ₱${(FARE.Regular+EXTRA[pick]).toLocaleString()}, Deluxe ₱${(FARE.Deluxe+EXTRA[pick]).toLocaleString()}.${on?'':' This destination is not drawn on the map yet.'}</p>
 <button class="go">Book this route</button><p><small id="note">Simplified diagram, not to scale or for navigation.</small></p></div>`;
 const from=STATIONS.includes(start)?start:STATIONS[0];
 const full={Cubao:'Araneta City Bus Port, Cubao, Quezon City',Pasay:'Pasay, Metro Manila',PITX:'Paranaque Integrated Terminal Exchange',Sampaloc:'Sampaloc, Manila',Kamias:'Kamias, Quezon City',Buendia:'Buendia, Pasay',Alabang:'Alabang, Muntinlupa',Monumento:'Monumento, Caloocan'};
 const o=encodeURIComponent(full[from]||from+', Philippines'),t=encodeURIComponent((pick=='La Union'?'San Fernando, La Union':pick)+', Philippines');
 $('.routemap').insertAdjacentHTML('beforebegin',`<p><label>Starting station<select id="from">${STATIONS.map(x=>`<option ${x==from?'selected':''}>${x}</option>`).join('')}</select></label></p><p><a href="https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${t}&travelmode=driving" target="_blank" rel="noopener">Open this route in Google Maps ↗</a></p>`);
 $('#from').onchange=e=>{start=e.target.value;views.routes()};
 if(!/claude/.test(location.hostname)){$('.routemap').outerHTML=`<iframe class="gmap" title="Road map from ${from} to ${pick}" src="https://maps.google.com/maps?saddr=${o}&daddr=${t}&output=embed" loading="lazy" allowfullscreen></iframe>`;$('#note').textContent='Map by Google. It shows a driving route, which may differ from the bus route.'}
 app.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>{pick=e.dataset.d;views.routes()});
 $('.go').onclick=()=>{trip=null;save('me',{...load('me',{}),dest:pick});location.hash='register'}};
route();
