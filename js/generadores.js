// Generadores de ejercicios por tema y grado.
// L = nivel: 0 Inicial, 1-6 Primaria, 7-11 Secundaria.
const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const P=a=>a[R(0,a.length-1)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const lcm=(a,b)=>a/gcd(a,b)*b;
const F=n=>String(+(+n).toFixed(4));
const Z=n=>n<0?`(${n})`:`${n}`;
const S=n=>n<0?`(${n})`:`(+${n})`;
const sg=n=>n<0?`- ${-n}`:`+ ${n}`;
const co=a=>a==1?'':a==-1?'-':`${a}`;
const fs=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;return d==1?`${n}`:`${n}/${d}`};
const frR=(n,d)=>{const a=fs(n,d);const neg=a.startsWith('-');const alt=uniq([fs(n+1,d),fs(n,d+1),fs(n+d,d),fs(n-1,d),fs(n,2*d+1),fs(-n,d)]).filter(x=>x!=a&&x!='0'&&(neg||!x.startsWith('-')));return{a,alt:alt.slice(0,3)}};
const NAMES=['Ana','Luis','Rosa','Diego','Camila','Mateo','Valeria','Jorge','Lucía','Andrés'];
const two=()=>{const n=P(NAMES);return[n,P(NAMES.filter(x=>x!=n))]};

const TOPICS=[
{id:'conteo',name:'Conteo',min:0,max:1,g(L){const top=L?20:10,k=R(0,2);
 if(k==0){const n=R(3,top);return{q:'¿Cuántos puntos hay? Escribe el número.',dots:n,n}}
 if(k==1){const s=R(1,top-4);return{q:`¿Qué número sigue? ${s}, ${s+1}, ${s+2}, ___`,n:s+3}}
 const n=R(2,top);return{q:`¿Qué número va antes del ${n}?`,n:n-1}}},
{id:'comparar',name:'Comparar números',min:0,max:3,g(L){const m=[9,20,99,999][L];const a=R(0,m);const b=R(0,4)?R(0,m):a;const s=a<b?'<':a>b?'>':'=';
 return{q:`Escribe <, > o = : ${a} ___ ${b}`,a:s,alt:['<','>','='].filter(x=>x!=s)}}},
{id:'posicional',name:'Valor posicional',min:1,max:4,g(L){const d=L+1,n=R(10**(d-1),10**d-1);const nm=['unidades','decenas','centenas','unidades de millar','decenas de millar'];const i=R(0,d-1),dig=Math.floor(n/10**i)%10;
 return{q:`En el número ${n}, ¿qué cifra ocupa el lugar de las ${nm[i]}?`,n:dig,alt:shuf([0,1,2,3,4,5,6,7,8,9].filter(x=>x!=dig)).slice(0,3).map(String)}}},
{id:'suma',name:'Suma',min:0,max:6,g(L){const rg=[[1,5],[1,10],[10,99],[100,999],[1000,9999],[1000,99999],[10000,999999]][L];let a=R(...rg),b=R(...rg);
 if(L==1){a=R(1,12);b=R(1,20-a)}
 if(L>=3&&!R(0,2)){const c=R(...rg);return{q:`${a} + ${b} + ${c} =`,n:a+b+c}}
 return{q:`${a} + ${b} =`,n:a+b}}},
{id:'resta',name:'Resta',min:0,max:6,g(L){const rg=[[1,9],[1,20],[10,99],[100,999],[1000,9999],[1000,99999],[10000,999999]][L];let a=R(...rg),b=R(...rg);if(a<b)[a,b]=[b,a];
 return{q:`${a} - ${b} =`,n:a-b}}},
{id:'multiplicacion',name:'Multiplicación',min:2,max:6,g(L){let a,b;
 if(L==2){a=R(2,5);b=R(1,10)}else if(L==3){a=R(2,10);b=R(2,10)}else if(L==4){a=R(11,99);b=R(2,9)}else if(L==5){a=R(11,99);b=R(11,99)}else{a=R(100,999);b=R(11,99)}
 return{q:`${a} × ${b} =`,n:a*b}}},
{id:'division',name:'División',min:3,max:6,g(L){
 if(L==3){const b=R(2,10),c=R(1,10);return{q:`${b*c} ÷ ${b} =`,n:c}}
 if(L==4){const b=R(2,9),c=R(10,99);return{q:`${b*c} ÷ ${b} =`,n:c}}
 if(L==5){const b=R(11,25),c=R(10,60);return{q:`${b*c} ÷ ${b} =`,n:c}}
 const b=R(3,12),c=R(20,150),r=R(1,b-1);
 return{q:`Halla el cociente y el residuo: ${b*c+r} ÷ ${b}`,a:`cociente ${c}, residuo ${r}`,alt:[`cociente ${c+1}, residuo ${r}`,`cociente ${c}, residuo ${r+1}`,`cociente ${c-1}, residuo ${r}`]}}},
{id:'secuencias',name:'Secuencias',min:0,max:6,g(L){
 if(L>=5&&R(0,1)){const s=R(1,5),k=R(2,3);const v=[0,1,2,3].map(i=>s*k**i);return{q:`Completa la secuencia: ${v.join(', ')}, ___`,n:s*k**4}}
 const stp=[1,P([1,2]),P([2,5,10]),P([3,4,5,10,25]),P([6,7,8,9,15,25]),P([11,12,15,25,50]),P([12,15,25,50,125])][L];
 const desc=L>=3&&R(0,1);let s=R(1,10*(L+1));if(desc)s+=stp*5;const d=desc?-stp:stp;
 const v=[0,1,2,3].map(i=>s+d*i);return{q:`Completa la secuencia: ${v.join(', ')}, ___`,n:s+d*4}}},
{id:'fracciones',name:'Fracciones',min:3,max:9,g(L){
 if(L==3){const d=R(3,9),a=R(1,d-2),b=R(1,d-a-1);return{q:`${a}/${d} + ${b}/${d} =`,...frR(a+b,d)}}
 if(L==4){if(R(0,1)){const d=P([2,3,4,5,10]),a=R(1,d-1),k=R(2,10);return{q:`¿Cuánto es ${a}/${d} de ${d*k}?`,n:a*k}}
  const d=R(3,12),a=R(2,d),b=R(1,a-1);return{q:`${a}/${d} - ${b}/${d} =`,...frR(a-b,d)}}
 let d1=R(2,L<7?6:9),d2=R(2,L<7?6:9);if(d1==d2)d2++;let a=R(1,d1+1),b=R(1,d2+1);
 const ops=L==5?['+','-']:['+','-','×','÷'];const op=P(ops);
 if(op=='-'&&L<7&&a*d2<b*d1){[a,b]=[b,a];[d1,d2]=[d2,d1]}
 const n=op=='+'?a*d2+b*d1:op=='-'?a*d2-b*d1:op=='×'?a*b:a*d2;const d=op=='+'||op=='-'?d1*d2:op=='×'?d1*d2:d1*b;
 return{q:`${a}/${d1} ${op} ${b}/${d2} =`,...frR(n,d)}}},
{id:'decimales',name:'Decimales',min:4,max:8,g(L){
 if(L==4){const a=R(11,99)/10,b=R(11,99)/10;return R(0,1)?{q:`${F(a)} + ${F(b)} =`,n:a+b}:{q:`${F(Math.max(a,b))} - ${F(Math.min(a,b))} =`,n:Math.abs(a-b)}}
 if(L==5){const k=R(0,2);if(k==2){const a=R(101,999)/100,m=P([10,100,1000]);return{q:`${F(a)} × ${m} =`,n:a*m}}
  const a=R(101,999)/100,b=R(101,999)/100;return k?{q:`${F(a)} + ${F(b)} =`,n:a+b}:{q:`${F(Math.max(a,b))} - ${F(Math.min(a,b))} =`,n:Math.abs(a-b)}}
 const k=R(0,2);
 if(k==0){const a=R(11,99)/10,b=R(2,9);return{q:`${F(a)} × ${b} =`,n:a*b}}
 if(k==1){const a=R(11,49)/10,b=R(11,49)/10;return{q:`${F(a)} × ${F(b)} =`,n:a*b}}
 const c=R(11,99)/10,b=R(2,9);return{q:`${F(c*b)} ÷ ${b} =`,n:c}}},
{id:'porcentajes',name:'Porcentajes',min:5,max:11,g(L){
 const p=P(L<7?[10,20,25,50,75]:[5,12,15,30,35,40,60,80]),b=P([20,40,60,80,100,120,200,240,300,500]),v=p*b/100;const k=L<7?0:R(0,2);
 if(k==0)return{q:`¿Cuánto es el ${p}% de ${b}?`,n:v};
 if(k==1)return{q:`Una mochila cuesta S/ ${b} y tiene ${p}% de descuento. ¿Cuánto se paga?`,n:b-v,pre:'S/ '};
 const t=P([20,25,40,50]);const pp=P([10,20,25,40,50,60,75,80].filter(x=>t*x%100==0));
 return{q:`En un aula de ${t} estudiantes, ${t*pp/100} son mujeres. ¿Qué porcentaje del aula representan?`,n:pp,suf:'%'}}},
{id:'potencias',name:'Potencias y raíces',min:5,max:9,g(L){const k=R(0,3),big=L>=7;
 if(k==0){const b=R(2,big?20:12);return{q:`${b}² =`,n:b*b}}
 if(k==1){const b=R(2,big?10:5);return{q:`${b}³ =`,n:b**3}}
 if(k==2){const b=R(2,big?25:12);return{q:`Raíz cuadrada de ${b*b} =`,n:b}}
 const b=R(2,big?6:5);return{q:`Raíz cúbica de ${b**3} =`,n:b}}},
{id:'mcm',name:'MCM y MCD',min:5,max:8,g(L){const g0=R(2,8);let a=g0*R(1,6),b=g0*R(2,7);if(a==b)b+=g0;
 return R(0,1)?{q:`Halla el MCD de ${a} y ${b}.`,n:gcd(a,b)}:{q:`Halla el MCM de ${a} y ${b}.`,n:lcm(a,b)}}},
{id:'combinadas',name:'Operaciones combinadas',min:4,max:11,g(L){
 const f=[
 ()=>{const a=R(2,20),b=R(2,9),c=R(2,9);return[`${a} + ${b} × ${c} =`,a+b*c]},
 ()=>{const a=R(2,15),b=R(2,15),c=R(2,6);return[`(${a} + ${b}) × ${c} =`,(a+b)*c]},
 ()=>{const b=R(2,9),c=R(2,9),d=R(2,6),e=R(2,Math.min(10,b*c));return[`${b} × ${c} - ${d*e} ÷ ${d} =`,b*c-e]},
 ()=>{const a=R(26,60),b=R(2,5),c=R(2,5),d=R(1,9);return[`${a} - ${b} × ${c} + ${d} =`,a-b*c+d]}];
 if(L>=7)f.push(
 ()=>{const a=R(-9,9)||3,b=R(-9,-1),c=R(2,6);return[`${Z(a)} + ${Z(b)} × ${c} =`,a+b*c]},
 ()=>{const a=R(2,5),b=R(-6,-2),c=R(1,9);return[`${Z(b)}² - ${a} × ${c} =`,b*b-a*c]},
 ()=>{const a=R(5,20),b=R(-8,8)||2,c=R(1,9),d=R(2,5);return[`[${a} - (${b} - ${c})] × ${d} =`,(a-(b-c))*d]});
 const [q,n]=P(f)();return{q,n}}},
{id:'enteros',name:'Números enteros',min:7,max:8,g(L){const op=P(['+','-','×','÷']);
 if(op=='+'){const a=R(-15,15)||-4,b=R(-15,15)||7;return{q:`${S(a)} + ${S(b)} =`,n:a+b}}
 if(op=='-'){const a=R(-15,15)||-4,b=R(-15,15)||7;return{q:`${S(a)} - ${S(b)} =`,n:a-b}}
 if(op=='×'){const x=R(-12,12)||-3,y=R(-12,12)||5;return{q:`${S(x)} × ${S(y)} =`,n:x*y}}
 const y=P([-9,-8,-7,-6,-5,-4,-3,-2,2,3,4,5,6,7,8,9]),c=R(-12,12)||-2;return{q:`${S(y*c)} ÷ ${S(y)} =`,n:c}}},
{id:'ecuaciones',name:'Ecuaciones',min:6,max:11,g(L){const x=L<8?R(1,15):(R(-10,12)||3),pre='x = ';
 if(L==6){const k=R(0,2),a=R(2,20);
  if(k==0)return{q:`Resuelve: x + ${a} = ${x+a}`,n:x,pre};
  if(k==1)return{q:`Resuelve: x - ${a} = ${x}`,n:x+a,pre};
  const m=R(2,9);return{q:`Resuelve: ${m}x = ${m*x}`,n:x,pre}}
 const a=R(2,9),b=R(-20,20)||5;
 if(L==7)return{q:`Resuelve: ${a}x ${sg(b)} = ${a*x+b}`,n:x,pre};
 if(R(0,1))return{q:`Resuelve: ${a}(x ${sg(b)}) = ${a*(x+b)}`,n:x,pre};
 let c=R(2,9);if(c==a)c=a==9?2:a+1;const d=a*x+b-c*x;
 return{q:`Resuelve: ${a}x ${sg(b)} = ${c}x${d?' '+sg(d):''}`,n:x,pre}}},
{id:'sistemas',name:'Sistemas de ecuaciones',min:9,max:11,g(L){const x=R(-5,9),y=R(-5,9);const a1=R(1,4),b1=R(1,4),a2=R(1,4),b2=-R(1,4);
 const t=(a,b)=>`${co(a)}x ${b<0?'-':'+'} ${co(Math.abs(b))}y`;
 return{q:`Resuelve el sistema: ${t(a1,b1)} = ${a1*x+b1*y} ; ${t(a2,b2)} = ${a2*x+b2*y}`,a:`x = ${x}, y = ${y}`,
 alt:uniq([`x = ${y}, y = ${x}`,`x = ${x+1}, y = ${y-1}`,`x = ${-x}, y = ${-y}`,`x = ${x-1}, y = ${y+2}`]).filter(s=>s!=`x = ${x}, y = ${y}`).slice(0,3)}}},
{id:'cuadraticas',name:'Ecuaciones cuadráticas',min:10,max:11,g(L){const r1=R(-9,9),r2=R(-9,9),s=-(r1+r2),p=r1*r2;
 const q='x²'+(s?` ${s<0?'-':'+'} ${Math.abs(s)==1?'':Math.abs(s)}x`:'')+(p?` ${p<0?'-':'+'} ${Math.abs(p)}`:'')+' = 0';
 const fmt=(u,v)=>u==v?`x = ${u}`:`x = ${Math.min(u,v)} ; x = ${Math.max(u,v)}`;const a=fmt(r1,r2);
 return{q:`Resuelve: ${q}`,a,alt:uniq([fmt(-r1,-r2),fmt(r1+1,r2-1),fmt(-r1,r2),fmt(r1,r2+2)]).filter(z=>z!=a).slice(0,3)}}},
{id:'geometria',name:'Perímetro, área y volumen',min:3,max:11,g(L){const f=[];
 f.push(()=>{const a=R(3,20),b=R(2,15);return{q:`Halla el perímetro de un rectángulo de ${a} cm de largo y ${b} cm de ancho.`,n:2*(a+b),suf:' cm'}});
 f.push(()=>{const a=R(2,25);return{q:`Halla el perímetro de un cuadrado de ${a} cm de lado.`,n:4*a,suf:' cm'}});
 if(L>=4){f.push(()=>{const a=R(3,20),b=R(2,15);return{q:`Halla el área de un rectángulo de ${a} m de largo y ${b} m de ancho.`,n:a*b,suf:' m²'}});
  f.push(()=>{const a=R(2,15);return{q:`Halla el área de un cuadrado de ${a} cm de lado.`,n:a*a,suf:' cm²'}})}
 if(L>=5)f.push(()=>{const b=R(2,20),h=R(1,10)*2;return{q:`Halla el área de un triángulo de base ${b} cm y altura ${h} cm.`,n:b*h/2,suf:' cm²'}});
 if(L>=6){f.push(()=>{const r=R(1,10);return R(0,1)?{q:`Halla el área de un círculo de radio ${r} cm (usa pi = 3.14).`,n:3.14*r*r,suf:' cm²'}:{q:`Halla la longitud de una circunferencia de radio ${r} cm (usa pi = 3.14).`,n:2*3.14*r,suf:' cm'}});
  f.push(()=>{const a=R(2,10);return{q:`Halla el volumen de un cubo de ${a} cm de arista.`,n:a**3,suf:' cm³'}})}
 if(L>=7)f.push(()=>{const a=R(2,12),b=R(2,10),c=R(2,8);return{q:`Halla el volumen de un prisma rectangular de ${a} cm × ${b} cm × ${c} cm.`,n:a*b*c,suf:' cm³'}});
 if(L>=8)f.push(()=>{const [a,b,c]=P([[3,4,5],[5,12,13],[6,8,10],[8,15,17],[9,12,15],[7,24,25]]),k=R(1,2);return{q:`Un triángulo rectángulo tiene catetos de ${a*k} cm y ${b*k} cm. ¿Cuánto mide la hipotenusa?`,n:c*k,suf:' cm'}});
 return P(f)()}},
{id:'regla',name:'Regla de tres',min:6,max:11,g(L){
 if(L>=8&&R(0,1)){const T=P([24,36,48,60,72,120]);const ds=[2,3,4,6,8,12].filter(x=>T%x==0&&T/x>1);const w=P(ds);let w2=P(ds);if(w2==w)w2=ds.find(x=>x!=w);
  return{q:`${w} obreros construyen un muro en ${T/w} días. ¿En cuántos días lo construirían ${w2} obreros?`,n:T/w2,suf:' días'}}
 const it=P(['cuadernos','panes','lapiceros','kilos de arroz','botellas de agua']);const u=P([0.5,1,1.5,2,2.5,3,3.5,4,5]),a=R(2,8);let b=R(3,12);if(b==a)b++;
 return{q:`Si ${a} ${it} cuestan S/ ${F(u*a)}, ¿cuánto cuestan ${b} ${it}?`,n:u*b,pre:'S/ '}}},
{id:'estadistica',name:'Estadística',min:5,max:11,g(L){const k=L<7?0:R(0,2);
 if(k==0){const c=R(5,6);let v,m;do{m=R(5,15);v=Array.from({length:c-1},()=>R(m-5,m+5));v.push(m*c-v.reduce((s,x)=>s+x,0))}while(v[c-1]<1||v[c-1]>25);
  return{q:`Halla la media (promedio) de: ${shuf(v).join(', ')}`,n:m}}
 if(k==1){const c=P([5,7]);const v=Array.from({length:c},()=>R(1,30));const so=v.slice().sort((x,y)=>x-y);return{q:`Halla la mediana de: ${v.join(', ')}`,n:so[(c-1)/2]}}
 const m=R(1,12);const o=shuf([1,2,3,4,5,6,7,8,9,10,11,12].filter(x=>x!=m)).slice(0,4);return{q:`Halla la moda de: ${shuf([m,m,m,...o]).join(', ')}`,n:m}}},
{id:'probabilidad',name:'Probabilidad',min:8,max:11,g(L){
 if(R(0,1)){const [w,c]=P([['par',3],['mayor que 4',2],['menor que 3',2],['primo',3],['múltiplo de 3',2]]);return{q:`Se lanza un dado. ¿Cuál es la probabilidad de obtener un número ${w}?`,...frR(c,6)}}
 const r=R(1,8),b=R(1,8),v=R(0,5);const [nm,c]=P([['roja',r],['azul',b]]);
 return{q:`En una bolsa hay ${r} bolas rojas, ${b} azules${v?` y ${v} verdes`:''}. Si se saca una al azar, ¿cuál es la probabilidad de que sea ${nm}?`,...frR(c,r+b+v)}}},
{id:'problemas',name:'Problemas',min:1,max:11,g(L){const [n,m]=two();const f=[];
 if(L<=3){const mx=[0,20,99,500][L];
  f.push(()=>{const a=R(2,Math.floor(mx/2)),b=R(2,Math.floor(mx/2));return{q:`${n} tiene ${a} figuritas y ${m} le regala ${b}. ¿Cuántas figuritas tiene ahora?`,n:a+b}});
  f.push(()=>{const a=R(Math.floor(mx/2),mx),b=R(1,a-1);return{q:`En una caja hay ${a} galletas. ${n} reparte ${b}. ¿Cuántas galletas quedan?`,n:a-b}})}
 if(L>=3){
  f.push(()=>{const a=R(3,12),b=R(4,12);return{q:`${n} compra ${a} paquetes de cuadernos. Cada paquete trae ${b} cuadernos. ¿Cuántos cuadernos compró?`,n:a*b}});
  f.push(()=>{const b=R(3,9),c=R(4,15);return{q:`Se reparten ${b*c} caramelos entre ${b} niños en partes iguales. ¿Cuántos caramelos recibe cada uno?`,n:c}});
  f.push(()=>{const a=R(50,100),b=R(10,25),c=R(3,9);return{q:`${n} tiene S/ ${a}. Compra un libro de S/ ${b} y un cuaderno de S/ ${c}. ¿Cuánto dinero le queda?`,n:a-b-c,pre:'S/ '}})}
 if(L>=5){
  f.push(()=>{const a=R(5,20),b=R(15,35),c=R(3,12),d=R(10,25);return{q:`Una tienda vende ${a} polos a S/ ${b} cada uno y ${c} gorras a S/ ${d} cada una. ¿Cuánto recaudó en total?`,n:a*b+c*d,pre:'S/ '}});
  f.push(()=>{const a=R(8,25),d=R(6,15);return{q:`${n} lee ${a} páginas por día. ¿En cuántos días terminará un libro de ${a*d} páginas?`,n:d,suf:' días'}});
  f.push(()=>{const v=R(4,9)*10,h=R(2,6);return{q:`Un bus recorre ${v} km por hora. ¿Cuántos km recorre en ${h} horas?`,n:v*h,suf:' km'}})}
 if(L>=7){
  f.push(()=>{const e=R(4,15),k=R(2,4);return{q:`La edad de ${n} es ${['','','el doble','el triple','el cuádruple'][k]} de la edad de ${m}. Si juntos suman ${(k+1)*e} años, ¿cuántos años tiene ${m}?`,n:e,suf:' años'}});
  f.push(()=>{const x=R(3,30),b=R(2,20);return{q:`El doble de un número más ${b} es ${2*x+b}. ¿Cuál es el número?`,n:x}})}
 return P(f)()}}
];
const TM=Object.fromEntries(TOPICS.map(t=>[t.id,t]));
const BOX=new Set(['problemas','ecuaciones','sistemas','cuadraticas','geometria','regla','combinadas','estadistica','probabilidad','mcm','porcentajes']);
function wrongs(n,pre,suf,neg){const dec=(F(n).split('.')[1]||'').length,s=dec?10**-dec:1;
 return uniq(shuf([n+s,n-s,n+2*s,n-2*s,n+10*s,n-10*s,n*2,n+5*s,-n]).map(x=>+x.toFixed(4)).filter(x=>x!==+F(n)&&(neg||x>=0))).slice(0,3).map(x=>(pre||'')+F(x)+(suf||''))}
let seq=0;const uid=()=>Date.now().toString(36)+(seq++);
function mk(tid,type,L){const t=TM[tid],it=t.g(L);
 if(it.a==null)it.a=(it.pre||'')+F(it.n)+(it.suf||'');
 let alt=it.alt;if(!alt&&it.n!=null)alt=wrongs(+it.n,it.pre,it.suf,it.n<0||tid=='enteros');
 const o={id:uid(),t:tid,q:it.q,a:it.a,dots:it.dots||0,sp:BOX.has(tid)?'box':/=\s*$/.test(it.q)?'inline':'line'};
 const want=type=='mc'||(type=='mix'&&Math.random()<.5);
 if(want&&alt&&alt.length>=2)o.opts=shuf([it.a,...alt.slice(0,3)]);
 return o}
