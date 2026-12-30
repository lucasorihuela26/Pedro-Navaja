'use strict';
const $=id=>document.getElementById(id);
const estadoLabel={pendiente:'Pendiente',confirmado:'Confirmado',realizado:'Realizado',rechazado:'Rechazado',cancelado:'Cancelado'};
const paymentLabels={efectivo:'Efectivo',transferencia:'Transferencia',tarjeta:'Tarjeta',otro:'Otro'};
const fdate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires',year:'numeric',month:'2-digit',day:'2-digit'});
const today=()=>fdate.format(new Date());
function dateAdd(d,n){const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
const dayFmt=new Intl.DateTimeFormat('es-AR',{weekday:'short',timeZone:'UTC'}),longFmt=new Intl.DateTimeFormat('es-AR',{dateStyle:'long',timeZone:'UTC'});
function formatDate(d){return longFmt.format(new Date(d+'T12:00:00Z'))}
function hour(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function dayOf(d){return new Date(d+'T12:00:00Z').getUTCDay()}
const moneyFmt=new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0});
function money(n){return n===null||n===undefined?'A confirmar':moneyFmt.format(n)}
function servicePrice(s){return s.precio==null?'Consultar':(s.precio_tipo==='desde'?'Desde ':'')+money(s.precio)}
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n}
function button(txt,cls,fn){const b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function option(value,text){const o=el('option','',text);o.value=value;return o}
async function api(url,opts={}){return demoAPI(url,opts)}
const request=(url,method,data)=>api(url,{method,body:JSON.stringify(data)});

const weekDays=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];function branchSchedule(b){if(!b)return '';const days=b.dias===62?'Lunes a viernes':b.dias===126?'Lunes a sábado':b.dias===127?'Todos los días':weekDays.filter((_,i)=>b.dias&(1<<i)).join(', ');return days+' · '+hour(b.apertura)+' a '+hour(b.cierre)}
