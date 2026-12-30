let services=[],staffLabels={},branches=[],professionals=[];
let state={step:1,service:'',branch:'callao',professional:'any',date:'',slot:null,assigned:null},loading=false,requestSerial=0,trackingId='',trackingBusy=false,trackingLastStatus='';
function service(){return services.find(s=>s.id===state.service)}
function setError(msg){$('form-error').textContent=msg||''}
function setStep(n){state.step=n;setError('');document.querySelectorAll('.form-page').forEach((p,i)=>p.hidden=i!==n-1);document.querySelectorAll('.steps>span').forEach((p,i)=>{p.classList.toggle('active',i===n-1);p.classList.toggle('done',i<n-1);if(i===n-1)p.setAttribute('aria-current','step');else p.removeAttribute('aria-current')});$('back').hidden=n===1;$('next').textContent=['','Elegir día y horario','Continuar a mis datos','Simular reserva'][n];$('next').disabled=false;if(n===2){$('chosen-service').textContent=service()?.nombre+' · '+(state.professional==='any'?'Cualquiera disponible':staffLabels[state.professional]);renderDates();loadSlots()}if(n===3)renderSummary()}
function focusStep(n){setStep(n);const heading=$('page-'+n).querySelector('h3');heading.focus({preventScroll:true});document.querySelector('.booking-card').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})}
function chooseService(id){state.service=id;state.slot=null;state.assigned=null;document.querySelectorAll('.service-option').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)));setError('')}
function renderServices(){
 const menu=$('service-menu'),options=$('service-options');menu.replaceChildren();options.replaceChildren();
 if(!services.length){menu.append(el('p','field-note','No hay servicios activos.'));options.append(el('p','field-note','No hay servicios habilitados.'));return}
 services.forEach(s=>{
 const row=el('article','price-card'),info=el('div','price-card-info');info.append(el('h3','',s.nombre));if(s.detalle)info.append(el('p','',s.detalle));const price=el('div','price-card-value');price.append(el('span','',s.precio_tipo==='desde'?'DESDE':'PRECIO'),el('strong',s.precio==null?'unlisted':'',s.precio==null?'Consultar':money(s.precio)));const b=button('Reservar este servicio','button price-book',()=>{resetForm();chooseService(s.id);focusStep(1)});b.setAttribute('aria-label','Reservar '+s.nombre);row.append(info,price,b);menu.append(row);
 const o=button('','service-option',()=>chooseService(s.id));o.dataset.id=s.id;o.setAttribute('aria-pressed',String(state.service===s.id));const mark=el('span','service-choice-mark','✓');mark.setAttribute('aria-hidden','true');const txt=el('span','service-choice-name',s.nombre),amt=el('span','service-choice-price',servicePrice(s));o.append(mark,txt,amt);options.append(o)
 });
}
function selectedBranch(){return branches.find(b=>b.id===state.branch)}
function syncBranchDisplay(){const b=selectedBranch();$('booking-location-name').textContent=b?'Agenda de '+b.nombre:'Elegí una sucursal';$('booking-location-address').textContent=b?.direccion||'';$('booking-location-hours').textContent=branchSchedule(b);$('branch-hours').textContent=branchSchedule(b);document.querySelectorAll('.branch-menu-option').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.branch===state.branch)))}
function updateProfessionals(){const sel=$('staff'),list=professionals.filter(p=>p.sucursal===state.branch);sel.replaceChildren(option('any','Cualquiera disponible'),...list.map(p=>option(p.id,p.nombre)));sel.value=list.some(p=>p.id===state.professional)?state.professional:'any';state.professional=sel.value;state.slot=null;state.assigned=null;syncBranchDisplay();if(!list.length)setError('No hay profesionales disponibles en esta sucursal.')}
function selectBranch(id){state.branch=id;state.date='';state.professional='any';setError('');updateProfessionals()}
function closeBranchMenu(){ $('branch-menu').hidden=true;$('branch-toggle').setAttribute('aria-expanded','false') }
function openBranchMenu(){ $('branch-menu').hidden=false;$('branch-toggle').setAttribute('aria-expanded','true') }
$('branch-toggle').addEventListener('click',()=>{$('branch-menu').hidden?openBranchMenu():closeBranchMenu()});
document.addEventListener('click',e=>{if(!e.target.closest('.branch-switch'))closeBranchMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('branch-menu').hidden){closeBranchMenu();$('branch-toggle').focus()}});
function goToBranch(id){if(loading)return;const saved=state.service;resetForm();selectBranch(id);if(saved&&services.some(s=>s.id===saved))chooseService(saved);closeBranchMenu();$('turnos').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});$('booking-location-name').focus?.({preventScroll:true})}
function renderBranches(){const prev=state.branch;state.branch=branches.some(b=>b.id===prev)?prev:branches[0]?.id||'';
 const root=$('branch-menu-list');root.replaceChildren();if(!branches.length)root.append(el('p','field-note','No hay sucursales disponibles.'));
 for(const b of branches){const choice=button('','branch-menu-option',()=>goToBranch(b.id));choice.dataset.branch=b.id;choice.setAttribute('aria-pressed',String(b.id===state.branch));const details=el('span','branch-menu-details');details.append(el('strong','',b.nombre),el('small','',b.direccion),el('small','branch-menu-hours',branchSchedule(b)));choice.append(details,el('span','branch-menu-mark','✓'));root.append(choice)}
 updateProfessionals();
 const callao=branches.find(b=>b.id==='callao'),multiple=branches.length!==1||!callao,primary=branches[0];if(primary)$('hero-location').replaceChildren(el('span','small-line'),document.createTextNode(multiple?' BUENOS AIRES · NUESTRAS SUCURSALES':' '+primary.direccion.toUpperCase()));
}
async function loadCatalog(){
 try{const d=await api('/api/catalogo');services=d.servicios;professionals=d.profesionales;branches=d.sucursales||[];staffLabels=Object.fromEntries(professionals.map(s=>[s.id,s.nombre]));renderBranches();renderServices();if(!service())chooseService('');if(!branches.length)setError('No hay sucursales habilitadas.');}
 catch(e){$('service-menu').replaceChildren(el('p','error',e.message));setError(e.message)}
}
function isOpen(d){return !!(selectedBranch()?.dias & (1<<dayOf(d)))}
function firstDay(){let d=today();for(let i=0;i<7&&!isOpen(d);i++)d=dateAdd(d,1);return d}
const weekdayLong=new Intl.DateTimeFormat('es-AR',{weekday:'long',timeZone:'UTC'});
const dayMonth=new Intl.DateTimeFormat('es-AR',{day:'numeric',month:'short',timeZone:'UTC'});
function renderDates(){
 if(!state.date)state.date=firstDay();const root=$('date-bar');root.replaceChildren();const dates=[];for(let i=0;dates.length<6&&i<31;i++){const d=dateAdd(today(),i);if(isOpen(d))dates.push(d)}
 dates.forEach(d=>{const current=new Date(d+'T12:00:00Z'),b=button('','day',()=>{state.date=d;state.slot=null;state.assigned=null;renderDates();loadSlots()});b.setAttribute('aria-pressed',String(state.date===d));b.setAttribute('aria-label',formatDate(d));b.append(el('span','',d===today()?'Hoy':weekdayLong.format(current)),el('strong','',dayMonth.format(current)));root.append(b)});
 const date=$('custom-date');date.min=today();date.max=dateAdd(today(),30);date.value=state.date;
}
function showSelectedTime(){const out=$('chosen-time');out.hidden=state.slot===null||!state.assigned;if(!out.hidden)out.textContent='Elegiste '+formatDate(state.date)+' a las '+hour(state.slot)+' con '+staffLabels[state.assigned]+'.'}
async function loadSlots(){
 const serial=++requestSerial,root=$('slots');root.replaceChildren(el('p','field-note','Consultando horarios…'));$('next').disabled=true;setError('');showSelectedTime();
 try{const d=await api('/api/disponibilidad?'+new URLSearchParams({fecha:state.date,sucursal:state.branch,servicio:state.service,profesional:state.professional}));if(serial!==requestSerial||state.step!==2)return;root.replaceChildren();const available=d.slots.filter(s=>s.profesional);if(!available.length){state.slot=null;state.assigned=null;showSelectedTime();root.append(el('p','field-note','No hay horarios libres este día. Elegí otra fecha.'));return}
 if(!available.some(s=>s.inicio===state.slot&&s.profesional===state.assigned)){state.slot=null;state.assigned=null}
 for(const [title,group] of [['Mañana',available.filter(s=>s.inicio<720)],['Tarde',available.filter(s=>s.inicio>=720)]]){if(!group.length)continue;const section=el('div','slot-group'),label=el('p','slot-group-title',title),grid=el('div','slot-grid');group.forEach(s=>{const b=button(hour(s.inicio),'slot',()=>{state.slot=s.inicio;state.assigned=s.profesional;root.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));$('next').disabled=false;setError('');showSelectedTime()});b.setAttribute('aria-pressed',String(state.slot===s.inicio&&state.assigned===s.profesional));grid.append(b)});section.append(label,grid);root.append(section)}
 showSelectedTime();$('next').disabled=state.slot===null;
 }catch(e){if(serial!==requestSerial)return;root.replaceChildren(el('p','error',e.message));root.append(button('Reintentar','outline',loadSlots))}
}
function renderSummary(){const s=service(),root=$('booking-summary');root.replaceChildren(el('strong','summary-title','Tu solicitud'));const list=el('dl','summary-list');for(const [name,value] of [['Servicio',s.nombre],['Precio',servicePrice(s)],['Sucursal',selectedBranch()?.nombre],['Fecha',formatDate(state.date)],['Hora',hour(state.slot)],['Profesional',staffLabels[state.assigned]]]){const row=el('div','summary-row');row.append(el('dt','',name),el('dd','',value||'A confirmar'));list.append(row)}root.append(list)}
function resetForm(){const branch=state.branch||'callao';state={step:1,service:'',branch,professional:'any',date:'',slot:null,assigned:null};$('staff').value='any';if(branches.length)selectBranch(branch);$('name').value='Cliente Demo';$('phone').value='+54 9 11 0000 0000';$('phone-consent').checked=false;$('note').value='';$('confirmation').hidden=true;$('booking-form').hidden=false;chooseService('');setStep(1)}
$('staff').addEventListener('change',e=>{state.professional=e.target.value;state.slot=null;state.assigned=null});
$('custom-date').addEventListener('change',e=>{const v=e.target.value;if(!v||v<today()||v>dateAdd(today(),30)){setError('Elegí una fecha dentro de los próximos 30 días.');return}state.date=v;state.slot=null;state.assigned=null;renderDates();loadSlots()});
$('back').addEventListener('click',()=>{if(state.step>1)focusStep(state.step-1)});
$('booking-form').addEventListener('submit',e=>{e.preventDefault();$('next').click()});
$('next').addEventListener('click',async()=>{
 if(loading)return;setError('');
 if(state.step===1){if(!service()){setError('Elegí un servicio para continuar.');return}if(!selectedBranch()||!professionals.some(p=>p.sucursal===state.branch)){setError('Elegí una sucursal con profesionales disponibles.');return}focusStep(2);return}
 if(state.step===2){if(state.slot===null||!state.assigned){setError('Seleccioná un horario disponible.');return}focusStep(3);return}
 const nombre=$('name').value.trim(),telefono=$('phone').value.trim();if(!nombre){setError('Ingresá tu nombre de prueba.');$('name').focus();return}
 if(!/^\+[1-9]\d{9,14}$/.test(telefono.replace(/[\s().-]/g,''))){setError('Ingresá un celular con código de país, ej. +54 9 11 0000 0000.');$('phone').focus();return}
 if(!$('phone-consent').checked){setError('Confirmá que entendés que es una simulación.');return}
 loading=true;$('next').disabled=true;$('back').disabled=true;$('next').textContent='Guardando…';
 try{const r=await request('/api/reservas','POST',{servicio:state.service,sucursal:state.branch,profesional:state.assigned,fecha:state.date,inicio:state.slot,nombre,telefono,acepta_avisos:$('phone-consent').checked,nota:$('note').value.trim()});$('booking-form').hidden=true;$('confirmation').hidden=false;$('confirmation-details').textContent=r.reserva.servicio_nombre+' · '+formatDate(r.reserva.fecha)+' a las '+hour(r.reserva.inicio)+' · '+r.reserva.profesional_nombre+' · '+r.reserva.sucursal_nombre;$('confirmation-title').textContent=r.reserva.estado==='confirmado'?'¡Turno confirmado!':'Solicitud simulada.';$('confirmation-message').textContent=r.reserva.estado==='confirmado'?'Tu turno se confirmó automáticamente.':'Así se vería un turno pendiente. No se envió al local.';setTracking(r.reserva.id);$('tracking-link').href='?turno='+encodeURIComponent(r.reserva.id)+'#seguimiento';$('copy-feedback').textContent='';$('confirmation-title').focus({preventScroll:true});$('confirmation-title').scrollIntoView({behavior:'smooth',block:'start'});}
 catch(e){setError(e.message);$('next').disabled=false;$('next').textContent='Simular reserva'}
 finally{loading=false;$('back').disabled=false}
});
$('new-booking').addEventListener('click',()=>{resetForm();focusStep(1)});
// The link/capability token is unguessable and only returns the status and appointment details.
function extractCode(raw){const v=(raw||'').trim();if(/^[a-f0-9-]{36}$/i.test(v))return v.toLowerCase();try{const id=new URL(v,location.origin).searchParams.get('turno');return id&&/^[a-f0-9-]{36}$/i.test(id)?id.toLowerCase():''}catch{return ''}}
function setTracking(id){trackingId=id;trackingLastStatus='';$('tracking-empty').hidden=true;$('tracking-code').value=id;try{sessionStorage.setItem('pn-github-demo-last-turno',id)}catch{};loadTracking()}
function trackingMessage(s){return {pendiente:'Ejemplo de solicitud pendiente. No hay un turno real.',confirmado:'¡Tu turno fue confirmado! Podés asistir en el horario acordado.',rechazado:'No podemos atenderte en ese horario. Elegí otro turno.',realizado:'El servicio figura como realizado.',cancelado:'El turno fue cancelado.'}[s]||s}
async function loadTracking(){
 if(!trackingId||trackingBusy)return;trackingBusy=true;const current=trackingId;
 try{const {reserva:r}=await api('/api/seguimiento/'+encodeURIComponent(current));if(current!==trackingId)return;const root=$('tracking-status'),box=el('div','tracking-result '+r.estado);box.append(el('h3','',estadoLabel[r.estado]),el('p','',trackingMessage(r.estado)),el('strong','',r.servicio_nombre+' · '+r.profesional_nombre),el('p','',r.sucursal_nombre+' · '+r.sucursal_direccion),el('p','',formatDate(r.fecha)+' a las '+hour(r.inicio)+' · '+servicePrice(r)));if(r.motivo)box.append(el('p','',r.motivo));root.replaceChildren(box);$('tracking-empty').hidden=true;$('tracking-refresh').hidden=false;trackingLastStatus=r.estado;}
 catch(e){if(current===trackingId){$('tracking-status').replaceChildren(el('p','error',e.message));$('tracking-refresh').hidden=true}}
 finally{trackingBusy=false;if(current!==trackingId)loadTracking()}
}
$('lookup').addEventListener('click',()=>{const id=extractCode($('tracking-code').value);if(!id){$('tracking-status').replaceChildren(el('p','error','Pegá el enlace o código completo de la reserva.'));return}$('tracking-details').open=false;setTracking(id)});
$('tracking-code').addEventListener('keydown',e=>{if(e.key==='Enter')$('lookup').click()});
$('tracking-refresh').addEventListener('click',loadTracking);
$('copy-tracking').addEventListener('click',async()=>{if(!trackingId)return;const u=new URL(location.pathname,location.origin);u.searchParams.set('turno',trackingId);u.hash='seguimiento';try{await navigator.clipboard.writeText(u.href);$('copy-feedback').textContent='Enlace copiado.'}catch{$('copy-feedback').textContent='Abrí Mi turno y tocá la opción para consultar con código o enlace. Podés copiarlo desde ahí.'}});

setInterval(()=>{if(!document.hidden&&trackingId)loadTracking()},12000);
resetForm();loadCatalog();const linked=extractCode(new URL(location.href).searchParams.get('turno'));let saved='';try{saved=extractCode(sessionStorage.getItem('pn-github-demo-last-turno'))}catch{};if(linked||saved)setTracking(linked||saved);
// Subtle parallax only on desktop pointer devices; all booking controls stay still.
const roomHero=document.querySelector('.hero');
if(roomHero&&matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
 roomHero.addEventListener('pointermove',event=>{
  const b=roomHero.getBoundingClientRect(),x=(event.clientX-b.left)/b.width-.5,y=(event.clientY-b.top)/b.height-.5;
  roomHero.style.setProperty('--bgx',(-x*10).toFixed(1)+'px');roomHero.style.setProperty('--bgy',(-y*8).toFixed(1)+'px');
  roomHero.style.setProperty('--tx',(x*12).toFixed(1)+'px');roomHero.style.setProperty('--ty',(y*8).toFixed(1)+'px');
  roomHero.style.setProperty('--ry',(-8+x*8).toFixed(1)+'deg');roomHero.style.setProperty('--rx',(7-y*7).toFixed(1)+'deg');
 });
 roomHero.addEventListener('pointerleave',()=>['--bgx','--bgy','--tx','--ty','--ry','--rx'].forEach(k=>roomHero.style.removeProperty(k)));
}
