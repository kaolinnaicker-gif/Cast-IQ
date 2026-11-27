const $=i=>document.getElementById(i),DIR='N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ');
let mode='shore',lat,lon,name,deferred,last=null;
const f=(v,d=0)=>v==null||isNaN(v)?'—':(+v).toFixed(d),dir=d=>d==null?'':DIR[Math.round(d/22.5)%16];
const j=async u=>{const r=await fetch(u);if(!r.ok)throw Error('Request failed ('+r.status+')');return r.json()};
const tm=d=>d.toTimeString().slice(0,5);
const TIPS={'General':'Mixed baits and lures; work moving water and structure.','Shad (Elf)':'Fresh bait or spoons in the wash around first and last light.','Kob':'Fresh or live bait on the bottom near gullies, usually best at dusk and after dark.','Grunter':'Prawn or sand prawn on light tackle over sandy banks.','Kingfish':'Poppers or live bait over structure.','Tuna':'Troll or chum offshore; look for current and temperature breaks.','Dorado':'Troll lures near floating debris and weed lines.','Yellowtail':'Jigs or live bait over reefs.','Snoek':'Fast-trolled lures or jigs.','Rockfish':'Bait on the bottom close to rocks; only fish ledges in calm seas.'};
function tend(d){const a=Math.abs(d);if(a<=.1)return'Steady';const w=d>0?'Rising':'Falling';return a<=1.5?w+' slowly':a<=3.5?w:a<=6?w+' quickly':w+' very rapidly'}
async function geocode(q){const[n,...r]=q.split(',').map(s=>s.trim()),c=r.join(' ').toLowerCase();
const d=await j('https://geocoding-api.open-meteo.com/v1/search?count=10&name='+encodeURIComponent(n)),res=d.results||[];
const g=(c&&res.find(x=>(x.country||'').toLowerCase().includes(c)||(x.admin1||'').toLowerCase().includes(c)))||res[0];
if(!g)throw Error('Location not found. Try a nearby town name.');return g}
async function load(q){$('loading').classList.remove('hidden');$('error').classList.add('hidden');
try{if(q){const g=await geocode(q);lat=g.latitude;lon=g.longitude;name=[g.name,g.admin1,g.country].filter(Boolean).join(', ')}
if(lat==null)throw Error('Enter a location first.');
const b=`latitude=${lat}&longitude=${lon}&timezone=auto&past_days=1&forecast_days=${$('days').value}`;
const[w,m]=await Promise.all([j(`https://api.open-meteo.com/v1/forecast?${b}&wind_speed_unit=kn&current=pressure_msl&hourly=temperature_2m,precipitation_probability,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=sunrise,sunset`),
j(`https://marine-api.open-meteo.com/v1/marine?${b}&hourly=wave_height,wave_period,swell_wave_height,sea_surface_temperature`).catch(()=>null)]);
last=[w,m];render(w,m)}catch(e){$('error').textContent=e.message||'Something went wrong.';$('error').classList.remove('hidden')}
finally{$('loading').classList.add('hidden')}}
function render(w,m){const h=w.hourly,mh=m?m.hourly:null,T=h.time,key=w.current.time.slice(0,13);
let i=T.findIndex(t=>t.startsWith(key));if(i<0)i=Math.min(24,T.length-1);
const mv=k=>mh&&mh[k]?mh[k][i]:null,ws=h.wind_speed_10m[i],gu=h.wind_gusts_10m[i],wd=h.wind_direction_10m[i],wh=mv('wave_height'),wp=mv('wave_period'),sw=mv('swell_wave_height'),st=mv('sea_surface_temperature'),
ta=h.temperature_2m[i],cl=h.cloud_cover[i],rn=h.precipitation_probability[i],p=h.pressure_msl[i],d3=p-h.pressure_msl[Math.max(0,i-3)],boat=mode==='boat',sp=$('species').value;
let s=70;s+=ws<=10?10:ws<=15?0:ws<=20?-10:ws<=25?-25:-40;if(gu>30)s-=15;
if(wh!=null)s+=wh<=1.5?5:wh<=2.5?(boat?-10:-5):wh<=3.5?(boat?-25:-15):-35;
if(rn>60)s-=10;if(d3<=-3.5)s-=10;else if(d3<-.1)s+=8;else if(d3>=3.5)s-=5;
const unsafe=gu>=35||(wh!=null&&wh>=3.5)||d3<=-6;s=Math.max(0,Math.min(100,unsafe?Math.min(s,20):s));
const rate=unsafe?'Unsafe':s>=80?'Excellent':s>=65?'Good':s>=45?'Fair':'Poor',tr=tend(d3),arrow=d3>.1?'▲':d3<-.1?'▼':'●';
$('place').textContent=name;$('updated').textContent='Fetched '+new Date().toTimeString().slice(0,5)+' · model data may be hours old';
$('score').textContent=Math.round(s)+'/100';$('rating').textContent=rate;$('verdict').dataset.r=rate.toLowerCase();
$('summary').textContent=`${rate} conditions for ${mode} fishing${sp!=='General'?' ('+sp+')':''}. Wind ${f(ws)} kn ${dir(wd)}, gusts ${f(gu)} kn. Pressure ${tr.toLowerCase()}.`;
$('tags').innerHTML=[`${f(ws)} kn ${dir(wd)}`,wh!=null?`Waves ${f(wh,1)} m`:'No marine data',`${arrow} ${tr}`,`Rain ${f(rn)}%`].map(t=>`<span>${t}</span>`).join('');
$('wind').textContent=f(ws)+' kn';$('winddir').textContent='From '+dir(wd);$('gust').textContent=f(gu)+' kn';
$('waves').textContent=wh!=null?f(wh,1)+' m':'—';$('period').textContent=wp!=null?'Period '+f(wp)+' s':'No marine data';$('swell').textContent=sw!=null?f(sw,1)+' m':'—';
$('seatemp').textContent=st!=null?f(st,1)+'°C':'—';$('air').textContent=f(ta)+'°C';$('cloud').textContent='Cloud '+f(cl)+'%';$('rain').textContent=f(rn)+'%';
$('pressure').textContent=f(p,1);$('trend').textContent=`${arrow} ${tr} (${d3>=0?'+':''}${f(d3,1)} hPa / 3h)`;
const a=Math.max(0,i-12),e=Math.min(T.length,i+37),seg=h.pressure_msl.slice(a,e),lo=Math.min(...seg),span=(Math.max(...seg)-lo)||1,n=Math.max(seg.length-1,1),
pts=seg.map((v,k)=>[10+k/n*380,10+(1-(v-lo)/span)*70]),nx=pts[i-a][0],ny=pts[i-a][1];
$('pressurechart').innerHTML=`<svg viewBox="0 0 400 100"><polyline class="line" fill="none" stroke-width="2.5" points="${pts.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')}"/><circle class="dot" cx="${nx}" cy="${ny}" r="5"/><text x="10" y="98" fill="#8fb0bf" font-size="11">${i-a}h ago</text><text x="390" y="98" fill="#8fb0bf" font-size="11" text-anchor="end">+${e-1-i}h</text></svg>`;
let hs='';for(let k=i;k<Math.min(T.length,i+24);k+=2){const wv=mh&&mh.wave_height?mh.wave_height[k]:null;hs+=`<div class="hr">${T[k].slice(11,16)}<b>${f(h.wind_speed_10m[k])} kn</b>${wv!=null?f(wv,1)+' m':'—'}<br>${f(h.precipitation_probability[k])}%</div>`}
$('hours').innerHTML=hs;
const di=Math.max(0,w.daily.time.indexOf(T[i].slice(0,10))),sr=new Date(w.daily.sunrise[di]),ss=new Date(w.daily.sunset[di]),sh=(d,x)=>new Date(d.getTime()+x*60000);
$('sunrise').textContent=tm(sr);$('sunset').textContent=tm(ss);
const adv=[`Dawn window: ${tm(sh(sr,-60))}–${tm(sh(sr,90))}`,`Dusk window: ${tm(sh(ss,-90))}–${tm(sh(ss,60))}`,
ws>20?'Strong wind: fish sheltered spots and use heavier weights.':ws<=10?'Light wind: good for lighter tackle and casting accuracy.':'Moderate wind: fish with the wind at your back where possible.',
d3<-.1?'Pressure is falling, which often improves activity ahead of a front.':d3>.1?'Pressure is rising, so the bite can be slower right after a front passes.':'Pressure is steady, which usually means stable but average activity.',
(TIPS[sp]||'')+' (general tip, not a prediction)','Check tides for your exact spot before you go.'];
$('advice').innerHTML=adv.map(t=>`<div>${t}</div>`).join('');
const sf=[];if(gu>=25)sf.push(`Gusts up to ${f(gu)} kn.`);if(wh!=null&&wh>=2)sf.push(`Waves ${f(wh,1)} m: take extra care on rocks and ledges.`);
if(d3<=-3.5)sf.push('Pressure is falling quickly, so weather may be changing.');if(rn>60)sf.push('High chance of rain; storms are possible.');if(unsafe)sf.unshift('Conditions may be unsafe. Consider not fishing.');
$('safetytext').textContent=sf.length?sf.join(' '):'No major hazards in this forecast. Always check local marine warnings.';
$('windguru').href='https://www.windguru.cz/';$('dashboard').classList.remove('hidden')}
async function tides(){const k=$('tidekey').value.trim(),o=$('tideinfo');if(lat==null){o.textContent='Load a forecast first.';return}
if(!k){o.textContent='Enter your WorldTides API key first.';return}try{localStorage.setItem('wtkey',k)}catch(e){}o.textContent='Loading…';
try{const d=await j(`https://www.worldtides.info/api/v3?extremes&days=2&lat=${lat}&lon=${lon}&key=${encodeURIComponent(k)}`);if(d.error)throw Error(d.error);
o.innerHTML=(d.extremes||[]).map(x=>`<div>${x.type} · ${new Date(x.dt*1000).toLocaleString([],{weekday:'short',hour:'2-digit',minute:'2-digit'})} · ${f(x.height,2)} m</div>`).join('')||'No tide data returned.'}
catch(e){o.textContent='Tides unavailable: '+e.message}}
$('go').onclick=()=>load($('location').value);$('location').onkeydown=e=>{if(e.key==='Enter')load($('location').value)};
document.querySelectorAll('[data-loc]').forEach(b=>b.onclick=()=>{$('location').value=b.dataset.loc;load(b.dataset.loc)});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('selected',x===b));if(last)render(...last)});
$('species').onchange=()=>last&&render(...last);$('days').onchange=()=>load();$('refresh').onclick=()=>load();$('tides').onclick=tides;
$('gps').onclick=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{lat=p.coords.latitude;lon=p.coords.longitude;name='My location';$('location').value='My location';load()},()=>{$('error').textContent='Could not get your location. Allow location access or type a place.';$('error').classList.remove('hidden')}):0;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('install').classList.remove('hidden')});
$('install').onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$('install').classList.add('hidden')}};
try{$('tidekey').value=localStorage.getItem('wtkey')||''}catch(e){}
setInterval(()=>{if(!document.hidden&&lat!=null)load()},120000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
load($('location').value);
