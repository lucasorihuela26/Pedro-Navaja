// Demo exclusivamente visual: no servidor, cuentas, clientes ni mensajes reales.
const demoServices=[
 ['jubilado','Corte jubilado',15000,'fijo',30],['corte','Corte clásico',18000,'desde',30],
 ['degrade','Corte degradé (+ cejas)',20000,'fijo',30],['barba','Barbería tradicional',14000,'fijo',30],
 ['combo','Corte + barba (promo)',25000,'fijo',60],['lavado','Lavado',3000,'fijo',15],
 ['diseno','Diseño',2000,'desde',15],['claritos','Claritos / global',null,'consultar',120]
].map(([id,nombre,precio,precio_tipo,duracion])=>({id,nombre,precio,precio_tipo,duracion,activo:1,detalle:precio===null?'Precio a consultar con el local.':''}));
const demoBranch={id:'callao',nombre:'Callao',direccion:'Av. Callao 683, CABA',apertura:630,cierre:1200,dias:126,activo:1};
const demoStaff=[{id:'sillon1',nombre:'Lucas',activo:1,sucursal:'callao'},{id:'sillon2',nombre:'Pedro',activo:1,sucursal:'callao'}];
const demoRecords=new Map();
try{const saved=JSON.parse(sessionStorage.getItem('pn-github-demo-records')||'[]');for(const r of saved)if(r&&typeof r.id==='string')demoRecords.set(r.id,r)}catch{}
function demoSlots(fecha,servicio,profesional){
 const s=demoServices.find(x=>x.id===servicio);if(!s||!/^\d{4}-\d{2}-\d{2}$/.test(fecha||'')||fecha<today()||fecha>dateAdd(today(),30)||dayOf(fecha)===0)return [];
 const staff=profesional==='any'?demoStaff:demoStaff.filter(x=>x.id===profesional);
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Argentina/Buenos_Aires',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const [h,m]=clock.format(new Date()).split(':').map(Number);
 const slots=[];for(let i=630;i+s.duracion<=1200;i+=15){if(fecha===today()&&i<=h*60+m)continue;const available=staff.find(p=>![...demoRecords.values()].some(r=>r.fecha===fecha&&r.profesional===p.id&&r.inicio<i+s.duracion&&r.fin>i));if(available)slots.push({inicio:i,profesional:available.id});}return slots;
}
async function demoAPI(raw,opts={}){
 const url=new URL(raw,'https://demo.invalid'),p=url.pathname,q=url.searchParams,method=opts.method||'GET';
 if(p==='/api/catalogo'&&method==='GET')return {servicios:demoServices.map(({duracion,...s})=>({...s})),profesionales:demoStaff,sucursales:[demoBranch]};
 if(p==='/api/disponibilidad'&&method==='GET')return {slots:demoSlots(q.get('fecha'),q.get('servicio'),q.get('profesional'))};
 if(p==='/api/reservas'&&method==='POST'){
  const d=JSON.parse(opts.body||'{}'),s=demoServices.find(x=>x.id===d.servicio),p=demoStaff.find(x=>x.id===d.profesional);
  if(!s||!p||d.acepta_avisos!==true||!demoSlots(d.fecha,d.servicio,d.profesional).some(x=>x.inicio===d.inicio))throw Error('Elegí un horario de ejemplo disponible.');
  const id=crypto.randomUUID(),r={id,servicio:s.id,servicio_nombre:s.nombre,precio:s.precio,precio_tipo:s.precio_tipo,profesional:p.id,profesional_nombre:p.nombre,sucursal:'callao',sucursal_nombre:'Callao',sucursal_direccion:demoBranch.direccion,fecha:d.fecha,inicio:d.inicio,fin:d.inicio+s.duracion,estado:'pendiente',motivo:''};
  demoRecords.set(id,r);try{sessionStorage.setItem('pn-github-demo-records',JSON.stringify([...demoRecords.values()].slice(-20)))}catch{}
  return {reserva:r};
 }
 if(p.startsWith('/api/seguimiento/')&&method==='GET'){const r=demoRecords.get(p.split('/').at(-1));if(r)return {reserva:r};throw Error('Este ejemplo solo está disponible en la misma pestaña.')}
 throw Error('Esta función no está disponible en la vista previa visual.');
}
