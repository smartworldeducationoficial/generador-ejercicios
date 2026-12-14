// Interfaz del generador, vista previa y PDF.
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GR=['Inicial (5 años)','1° Primaria','2° Primaria','3° Primaria','4° Primaria','5° Primaria','6° Primaria','1° Secundaria','2° Secundaria','3° Secundaria','4° Secundaria','5° Secundaria'];
const KEY='genej-v1';
const INSTR={eval:'Lee con atención cada pregunta. Resuelve en los espacios indicados y muestra tu procedimiento.',ficha:'Resuelve los siguientes ejercicios.'};
const DEF={grade:4,topics:['suma','resta','multiplicacion','division','problemas'],count:10,type:'mix',doc:'eval',versions:1,key:true,total:20,school:'',title:'Evaluación de Matemáticas',teacher:'',instr:INSTR.eval,items:{A:[],B:[]},custom:[],view:'A'};
let st;
const valid=(id,L=st.grade)=>TM[id]&&TM[id].min<=L&&L<=TM[id].max;
const sel=()=>st.topics.filter(id=>valid(id));
let edit=null;const undo=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function msg(t){$('msg').textContent=t}
function pushUndo(){undo.push(JSON.stringify({items:st.items,custom:st.custom}));if(undo.length>40)undo.shift();$('undo').disabled=false}
const vers=()=>st.versions==2?['A','B']:['A'];
const list=v=>(st.items[v]||[]).concat(st.custom);
function pts(n){const t=+st.total||20;if(!n)return[];const b=Math.floor(t/n*2)/2;let r=Math.round((t-b*n)*2);return Array.from({length:n},()=>{let p=b;if(r>0){p+=.5;r--}return p})}
const fp=p=>`(${F(p)} ${p==1?'punto':'puntos'})`;

function generate(){pushUndo();const s=sel();if(!s.length){msg('Elige al menos un tema.');return}
 const seen=new Set();st.items={A:[],B:[]};
 for(const v of vers()){const per=s.map((_,i)=>Math.floor(st.count/s.length)+(i<st.count%s.length?1:0));
  s.forEach((tid,k)=>{for(let j=0;j<per[k];j++){let o,tr=0;do{o=mk(tid,st.type,st.grade)}while(seen.has(o.q)&&++tr<20);seen.add(o.q);st.items[v].push(o)}})}
 if(!vers().includes(st.view)&&st.view!='key')st.view='A';edit=null;msg('');save();render()}

function controls(){
 $('grade').value=st.grade;
 $('topics').innerHTML=TOPICS.filter(t=>valid(t.id)).map(t=>`<button type="button" class="chip" data-id="${t.id}" aria-pressed="${st.topics.includes(t.id)}">${esc(t.name)}</button>`).join('');
 for(const b of $('doc').children)b.setAttribute('aria-pressed',b.dataset.v==st.doc);
 $('count').value=st.count;$('type').value=st.type;$('versions').value=st.versions;$('total').value=st.total;$('key').checked=st.key;
 $('totalw').style.visibility=st.doc=='eval'?'visible':'hidden';
 for(const k of ['school','title','teacher','instr'])$(k).value=st[k];
}

function itemHTML(o,i,p,v){
 const eva=st.doc=='eval';
 if(edit&&edit.v==v&&edit.id==o.id){
  const ops=o.opts?o.opts.map((x,j)=>`<div class="o"><input type="radio" name="eok" value="${j}" ${x==o.a?'checked':''} aria-label="Correcta"><input type="text" class="eop" value="${esc(x)}" aria-label="Opción ${'abcd'[j]}"></div>`).join(''):'';
  return `<li class="it"><div class="qq"><b>${i+1}.</b><span>Editando</span></div><div class="ed"><textarea id="eq" aria-label="Enunciado">${esc(o.q)}</textarea>${o.opts?'<span class="tag">Marca la opción correcta:</span>'+ops:`<input type="text" id="ea" value="${esc(o.a)}" aria-label="Respuesta">`}<div class="tools" style="margin-left:0"><button type="button" data-act="ok" data-id="${o.id}">Guardar</button><button type="button" data-act="cancel">Cancelar</button></div></div></li>`}
 let h=`<li class="it"><div class="qq"><b>${i+1}.</b><span>${esc(o.q)}${!o.opts&&o.sp=='inline'?'<span class="ln"></span>':''}</span>${eva?`<span class="pts">${fp(p)}</span>`:''}</div>`;
 if(o.dots)h+=`<div class="dots">${'<i></i>'.repeat(o.dots)}</div>`;
 if(o.opts)h+=`<div class="ops">${o.opts.map((x,j)=>`<span>${'abcd'[j]}) ${esc(x)}</span>`).join('')}</div>`;
 else if(o.sp=='box')h+=`<div class="box"></div><div class="ans">Respuesta: <span class="u"></span></div>`;
 else if(o.sp!='inline')h+=`<div class="ans">Respuesta: <span class="u"></span></div>`;
 const own=o.t=='propio';
 h+=`<div class="tools">${own?'<span class="tag">Propio</span>':`<button type="button" data-act="re" data-id="${o.id}">Cambiar</button>`}<button type="button" data-act="ed" data-id="${o.id}">Editar</button><button type="button" class="rm" data-act="rm" data-id="${o.id}">Quitar</button>${own?'':`<span class="tag">${esc(TM[o.t]?TM[o.t].name:'')}</span>`}</div></li>`;
 return h}

function headHTML(v){const eva=st.doc=='eval',t=st.title+(st.versions==2?` - Versión ${v}`:'');
 return `${st.school?`<div class="sc">${esc(st.school)}</div>`:''}<h3>${esc(t)}</h3>
 <div class="hd"><div><span>Nombre y apellidos: <span class="u" style="min-width:14em"></span></span><span>Grado: ${esc(GR[st.grade])} &nbsp; Sección: <span class="u s"></span> &nbsp; Fecha: <span class="u s"></span></span>${st.teacher?`<span>Docente: ${esc(st.teacher)}</span>`:''}</div>${eva?`<div class="nota"><span>Nota</span><b>/${esc(F(+st.total||20))}</b></div>`:''}</div>
 ${st.instr?`<p class="ins">${esc(st.instr)}</p>`:''}`}

function render(){
 const vs=vers(),tabs=vs.map(v=>[v,vs.length>1?`Versión ${v}`:'Hoja']);tabs.push(['key','Clave']);
 if(st.view!='key'&&!vs.includes(st.view))st.view='A';
 $('tabs').innerHTML=tabs.map(([k,l])=>`<button type="button" data-v="${k}" aria-pressed="${st.view==k}">${l}</button>`).join('');
 $('undo').disabled=!undo.length;
 const sh=$('sheet');
 if(!list('A').length){sh.innerHTML='<p class="empty">Aún no hay ejercicios. Elige el grado y los temas, y pulsa Generar ejercicios.</p>';return}
 if(st.view=='key'){sh.innerHTML=`<h3>Clave de respuestas</h3>`+vs.map(v=>`${vs.length>1?`<p><b>Versión ${v}</b></p>`:''}<ol class="key">${list(v).map((o,i)=>`<li><b>${i+1}.</b> ${o.opts?`${'abcd'[o.opts.indexOf(o.a)]}) `:''}${esc(o.a)}</li>`).join('')}</ol>`).join('')+`<p class="note">${esc(GR[st.grade])} · ${list('A').length} ejercicios</p>`;return}
 const v=st.view,l=list(v),p=pts(l.length);
 sh.innerHTML=headHTML(v)+`<ol class="its">${l.map((o,i)=>itemHTML(o,i,p[i],v)).join('')}</ol>`;
}

function find(id){for(const v of ['A','B']){const a=st.items[v]||[],i=a.findIndex(o=>o.id==id);if(i>=0)return{arr:a,i}}const i=st.custom.findIndex(o=>o.id==id);return i>=0?{arr:st.custom,i}:null}

$('sheet').addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b)return;const act=b.dataset.act,f=b.dataset.id?find(b.dataset.id):null;
 if(act=='cancel'){edit=null;render();return}
 if(!f)return;const o=f.arr[f.i];
 if(act=='rm'){pushUndo();f.arr.splice(f.i,1)}
 else if(act=='re'){pushUndo();let n,tr=0;do{n=mk(o.t,o.opts?'mc':'dev',st.grade)}while(n.q==o.q&&++tr<10);f.arr[f.i]=n}
 else if(act=='ed'){edit={v:st.view,id:o.id};render();const q=$('eq');if(q)q.focus();return}
 else if(act=='ok'){pushUndo();const q=$('eq').value.trim();if(q)o.q=q;
  if(o.opts){const ins=[...document.querySelectorAll('.eop')].map(x=>x.value.trim());const r=document.querySelector('input[name=eok]:checked');ins.forEach((x,j)=>{if(x)o.opts[j]=x});o.a=o.opts[r?+r.value:0]}
  else o.a=$('ea').value.trim();edit=null}
 save();render()});

$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.view=b.dataset.v;edit=null;save();render()});
$('topics').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const id=b.dataset.id;st.topics=st.topics.includes(id)?st.topics.filter(x=>x!=id):[...st.topics,id];save();controls()});
$('todos').addEventListener('click',()=>{st.topics=TOPICS.filter(t=>valid(t.id)).map(t=>t.id);save();controls()});
$('ninguno').addEventListener('click',()=>{st.topics=[];save();controls()});
$('limpiar').addEventListener('click',()=>{const was=st.doc;
 Object.assign(st,{topics:[],count:DEF.count,type:DEF.type,versions:DEF.versions,key:DEF.key,total:DEF.total,doc:DEF.doc});
 if(st.instr==INSTR[was])st.instr=INSTR[st.doc];
 if(st.title=='Ficha de práctica de Matemáticas')st.title=DEF.title;
 if(st.view=='B')st.view='A';
 save();controls();render();msg('Filtros limpios. Elige los temas y pulsa Generar ejercicios.')});
$('doc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const was=st.doc;st.doc=b.dataset.v;
 if(st.instr==INSTR[was])st.instr=INSTR[st.doc];
 if(st.doc=='ficha'&&st.title=='Evaluación de Matemáticas')st.title='Ficha de práctica de Matemáticas';
 if(st.doc=='eval'&&st.title=='Ficha de práctica de Matemáticas')st.title='Evaluación de Matemáticas';
 save();controls();render()});
$('grade').addEventListener('change',e=>{st.grade=+e.target.value;if(!sel().length)st.topics=TOPICS.filter(t=>valid(t.id)).slice(0,4).map(t=>t.id);save();controls();msg('Grado cambiado. Pulsa Generar ejercicios para crear la hoja de este grado.')});
$('count').addEventListener('change',e=>{st.count=Math.max(1,Math.min(40,Math.round(+e.target.value)||10));e.target.value=st.count;save()});
$('type').addEventListener('change',e=>{st.type=e.target.value;save()});
$('versions').addEventListener('change',e=>{st.versions=+e.target.value;save();if(st.versions==2&&!st.items.B.length&&st.items.A.length)generate();else render()});
$('total').addEventListener('change',e=>{st.total=Math.max(1,Math.min(100,+e.target.value||20));e.target.value=st.total;save();render()});
$('key').addEventListener('change',e=>{st.key=e.target.checked;save()});
for(const k of ['school','title','teacher','instr'])$(k).addEventListener('input',e=>{st[k]=e.target.value;save();render()});
$('gen').addEventListener('click',generate);
$('undo').addEventListener('click',()=>{const u=undo.pop();if(!u)return;const d=JSON.parse(u);st.items=d.items;st.custom=d.custom;edit=null;save();render()});
$('add').addEventListener('click',()=>{const q=$('cq').value.trim(),a=$('ca').value.trim();if(!q||!a){msg('Escribe el enunciado y la respuesta correcta.');return}
 pushUndo();const w=$('cw').value.split(';').map(s=>s.trim()).filter(Boolean).slice(0,3);
 const o={id:uid(),t:'propio',q,a,dots:0,sp:/=\s*$/.test(q)?'inline':'box'};if(w.length)o.opts=shuf([a,...w]);
 st.custom.push(o);$('cq').value=$('ca').value=$('cw').value='';if(st.view=='key')st.view='A';msg('Ejercicio agregado al final de la hoja.');save();render()});

function plain(){const out=[];for(const v of vers()){const l=list(v),p=pts(l.length);
 if(st.school)out.push(st.school);out.push(st.title+(st.versions==2?` - Versión ${v}`:''),`Grado: ${GR[st.grade]}`,'Nombre: ____________________   Fecha: __________','');if(st.instr)out.push(st.instr,'');
 l.forEach((o,i)=>{out.push(`${i+1}. ${o.q}${st.doc=='eval'?' '+fp(p[i]):''}`);if(o.dots)out.push('   '+'o '.repeat(o.dots));if(o.opts)out.push('   '+o.opts.map((x,j)=>`${'abcd'[j]}) ${x}`).join('    '));out.push('')})}
 if(st.key){out.push('CLAVE DE RESPUESTAS');for(const v of vers()){if(st.versions==2)out.push(`Versión ${v}`);list(v).forEach((o,i)=>out.push(`${i+1}. ${o.opts?'abcd'[o.opts.indexOf(o.a)]+') ':''}${o.a}`))}}
 return out.join('\n')}
$('copy').addEventListener('click',async()=>{if(!list('A').length){msg('Primero genera ejercicios.');return}if(!(await Auth.permitirDescarga()))return;try{await navigator.clipboard.writeText(plain());msg('Texto copiado. Puedes pegarlo en Word o Google Docs.')}catch(e){msg('No se pudo copiar en esta vista.')}});

function makePDF(){
 const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});const W=210,M=18,CW=W-2*M,BOT=280,LH=5.4;let y=M;
 const T=s=>String(s).replace(/[−–]/g,'-').replace(/[^\x00-\xFF]/g,'?');
 const need=h=>{if(y+h>BOT){doc.addPage();y=M}};
 const eva=st.doc=='eval';
 vers().forEach((v,vi)=>{if(vi){doc.addPage();y=M}
  doc.setTextColor(20);
  if(st.school){doc.setFont('helvetica','bold');doc.setFontSize(10);doc.text(T(st.school),M,y);y+=6}
  doc.setFont('helvetica','bold');doc.setFontSize(16);const tl=doc.splitTextToSize(T(st.title+(st.versions==2?` - Versión ${v}`:'')),CW);doc.text(tl,W/2,y+2,{align:'center'});y+=tl.length*7+3;
  const bh=st.teacher?24:18,nw=eva?26:0;doc.setLineWidth(.4);doc.rect(M,y,CW,bh);
  doc.setFont('helvetica','normal');doc.setFontSize(10.5);
  const x1=M+3,lw=CW-nw-6;doc.text('Nombre y apellidos:',x1,y+6.5);doc.line(x1+36,y+7,x1+lw,y+7);
  doc.text(T(`Grado: ${GR[st.grade]}`),x1,y+14);const sx=x1+48;doc.text('Sección:',sx,y+14);doc.line(sx+16,y+14.5,sx+32,y+14.5);doc.text('Fecha:',sx+38,y+14);doc.line(sx+51,y+14.5,x1+lw,y+14.5);
  if(st.teacher)doc.text(T(`Docente: ${st.teacher}`),x1,y+21);
  if(eva){const nx=M+CW-nw;doc.line(nx,y,nx,y+bh);doc.setFontSize(9);doc.text('Nota',nx+nw/2,y+5,{align:'center'});doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text(T('/'+F(+st.total||20)),nx+nw/2,y+bh-3,{align:'center'})}
  y+=bh+7;
  if(st.instr){doc.setFont('helvetica','italic');doc.setFontSize(10);const il=doc.splitTextToSize(T(st.instr),CW);doc.text(il,M,y);y+=il.length*4.8+4}
  const l=list(v),p=pts(l.length);
  l.forEach((o,i)=>{doc.setFontSize(11);doc.setFont('helvetica','normal');
   const pt=eva?T(fp(p[i])):'';const qw=CW-8-(pt?26:0);const ql=doc.splitTextToSize(T(o.q),qw);
   let ol=null,oc=1;if(o.opts){ol=o.opts.map((x,j)=>T(`${'abcd'[j]}) ${x}`));const mw=Math.max(...ol.map(s=>doc.getTextWidth(s)));oc=mw<(CW-8)/4-4?4:mw<(CW-8)/2-4?2:1}
   const dr=o.dots?Math.ceil(o.dots/10):0;
   const h=ql.length*LH+(dr?dr*7+3:0)+(ol?Math.ceil(ol.length/oc)*6+2:o.sp=='box'?34:o.sp=='line'?9:0)+5;
   need(Math.min(h,BOT-M));
   doc.setFont('helvetica','bold');doc.text(`${i+1}.`,M,y);doc.setFont('helvetica','normal');doc.text(ql,M+8,y);
   if(pt){doc.setFontSize(9);doc.setTextColor(110);doc.text(pt,W-M,y,{align:'right'});doc.setTextColor(20);doc.setFontSize(11)}
   if(!ol&&o.sp=='inline'){const lx=M+8+doc.getTextWidth(ql[ql.length-1])+2,ly=y+(ql.length-1)*LH+1;doc.setLineWidth(.3);doc.line(lx,ly,Math.min(lx+28,M+CW),ly)}
   y+=ql.length*LH;
   if(dr){doc.setFillColor(29,63,166);for(let k=0;k<o.dots;k++)doc.circle(M+12+(k%10)*7,y+(Math.floor(k/10))*7,2,'F');y+=dr*7+1}
   if(ol){y+=1;ol.forEach((s,j)=>{const c=j%oc;if(j&&!c)y+=6;doc.text(s,M+8+c*(CW-8)/oc,y)});y+=7}
   else if(o.sp=='box'){doc.setDrawColor(200);doc.setLineWidth(.2);doc.rect(M+8,y-1,CW-8,22);doc.setDrawColor(0);doc.setFontSize(10.5);doc.text('Respuesta:',M+8,y+28);doc.setLineWidth(.3);doc.line(M+28,y+28.5,M+90,y+28.5);y+=36}
   else if(o.sp=='line'){doc.setFontSize(10.5);doc.text('Respuesta:',M+8,y+3);doc.setLineWidth(.3);doc.line(M+28,y+3.5,M+90,y+3.5);y+=10}
   else y+=3;
   y+=2})});
 if(st.key){doc.addPage();y=M;doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text('Clave de respuestas',M,y);y+=6;doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(T(`${st.title} · ${GR[st.grade]}`),M,y);y+=8;
  vers().forEach(v=>{if(st.versions==2){need(10);doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text(`Versión ${v}`,M,y);y+=7}
   doc.setFont('helvetica','normal');doc.setFontSize(10.5);
   list(v).forEach((o,i)=>{const s=doc.splitTextToSize(T(`${i+1}. ${o.opts?'abcd'[o.opts.indexOf(o.a)]+') ':''}${o.a}`),CW);need(s.length*5+1);doc.text(s,M,y);y+=s.length*5+1});y+=5})}
 const N=doc.getNumberOfPages();for(let i=1;i<=N;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(120);doc.text(T(`Página ${i} de ${N}`),W/2,290,{align:'center'});doc.setTextColor(20)}
 return doc.output('blob')}

function nombreArchivo(){return (st.title||'ejercicios').replace(/[^\wáéíóúñÁÉÍÓÚÑ -]/g,'').trim().slice(0,60)+' - '+GR[st.grade].replace(/[°()]/g,'')+'.pdf'}
function bajar(blob,name){const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
$('pdf').addEventListener('click',async()=>{
 if(!list('A').length){msg('Primero genera ejercicios.');return}
 if(!window.jspdf){msg('No se pudo cargar el generador de PDF. Revisa tu internet y recarga.');return}
 const b=$('pdf');b.disabled=true;
 try{if(!(await Auth.permitirDescarga()))return;
  bajar(makePDF(),nombreArchivo());msg('PDF descargado.')}
 catch(e){console.error(e);msg('Hubo un error al crear el PDF.')}
 finally{b.disabled=false}});

function start(data){
 let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
 st=Object.assign({},DEF,saved);st.items=Object.assign({A:[],B:[]},st.items);st.custom=st.custom||[];
 $('grade').innerHTML=GR.map((g,i)=>`<option value="${i}">${g}</option>`).join('');
 controls();if(!st.items.A.length&&!st.custom.length)generate();else render();
 undo.length=0;$('undo').disabled=true}
window.App={msg};
start({});
}
