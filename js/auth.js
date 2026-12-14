// Cuentas de usuario, prueba gratis y activación por WhatsApp (Supabase).
{
const C = window.CONFIG;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEMO = !C.SUPABASE_URL || C.SUPABASE_URL.includes('TU-PROYECTO') || !window.supabase;
const sb = DEMO ? null : window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
let perfil = null, modo = 'entrar';

const fecha = d => new Date(d).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
const activo = () => perfil && perfil.pagado_hasta && new Date(perfil.pagado_hasta) > new Date();
const restantes = () => perfil ? Math.max(0, C.PRUEBAS_GRATIS - perfil.descargas_gratis) : 0;

function wa(plan) {
  const t = `Hola, quiero activar el ${C.NOMBRE_APP}.\nPlan: ${plan.nombre} (S/ ${plan.precio})\nMi correo: ${perfil ? perfil.email : ''}`;
  return `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent(t)}`;
}

function barra() {
  const b = $('cuenta');
  if (DEMO) { b.innerHTML = '<span>Modo de prueba local: sin login ni límites. Configura Supabase en config.js para vender.</span>'; return; }
  if (!perfil) { b.innerHTML = ''; return; }
  const estado = activo() ? `Plan activo hasta el ${fecha(perfil.pagado_hasta)}`
    : perfil.pagado_hasta ? `Tu plan venció el ${fecha(perfil.pagado_hasta)}`
    : `Prueba gratis: te quedan ${restantes()} de ${C.PRUEBAS_GRATIS} descargas`;
  b.innerHTML = `<span><b>${esc(perfil.nombre || perfil.email)}</b> · ${esc(estado)}</span>
    <span class="acc">${perfil.es_admin ? '<a class="btn" href="admin.html">Panel</a>' : ''}<button type="button" class="btn" id="verPlanes">${activo() ? 'Renovar' : 'Ver planes'}</button><button type="button" class="btn" id="salir">Salir</button></span>`;
  $('verPlanes').onclick = () => planes('');
  $('salir').onclick = async () => { await sb.auth.signOut(); perfil = null; barra(); login(true); };
}

function planes(aviso) {
  $('planesAviso').textContent = aviso;
  $('planesPago').textContent = C.INSTRUCCIONES_PAGO;
  if (C.QR_PAGO) { $('planesQr').src = C.QR_PAGO; $('planesQr').hidden = false; }
  $('planesLista').innerHTML = C.PLANES.map(p => `<div class="plan"><b>${esc(p.nombre)}</b><span class="precio">S/ ${esc(p.precio)}</span><span>${esc(p.detalle || '')}</span><a class="btn main" href="${wa(p)}" target="_blank" rel="noopener">Pedir por WhatsApp</a></div>`).join('');
  $('planesWa').textContent = '+' + C.WHATSAPP;
  $('planes').hidden = false;
}
$('planesCerrar').onclick = () => { $('planes').hidden = true; };

function login(show) {
  $('login').hidden = !show;
  if (!show) return;
  for (const b of $('loginTabs').children) b.setAttribute('aria-pressed', b.dataset.m === modo);
  for (const el of document.querySelectorAll('.solo-registro')) el.hidden = modo !== 'registro';
  $('lPass').parentElement.hidden = modo === 'recuperar' ;
  $('lEnviar').textContent = { entrar: 'Ingresar', registro: 'Crear cuenta', recuperar: 'Enviar enlace', nueva: 'Guardar contraseña' }[modo];
  $('lEmail').parentElement.hidden = modo === 'nueva';
  $('lOlvide').hidden = modo !== 'entrar';
  $('loginTabs').hidden = modo === 'nueva';
}
$('loginTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; modo = b.dataset.m; $('lMsg').textContent = ''; login(true); };
$('lOlvide').onclick = () => { modo = 'recuperar'; $('lMsg').textContent = 'Escribe tu correo y te enviaremos un enlace para crear una nueva contraseña.'; login(true); };

$('lForm').onsubmit = async e => {
  e.preventDefault();
  const email = $('lEmail').value.trim(), pass = $('lPass').value, m = $('lMsg'), btn = $('lEnviar');
  m.textContent = ''; btn.disabled = true;
  try {
    if (modo === 'entrar') {
      const { error } = await sb.auth.signInWithPassword({ email, password: pass });
      if (error) throw error;
    } else if (modo === 'registro') {
      if (pass.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
      const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: { nombre: $('lNombre').value.trim(), telefono: $('lTel').value.trim() } } });
      if (error) throw error;
      if (!data.session) { m.textContent = 'Cuenta creada. Revisa tu correo y confirma tu cuenta para ingresar.'; modo = 'entrar'; login(true); }
    } else if (modo === 'recuperar') {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      if (error) throw error;
      m.textContent = 'Listo. Revisa tu correo y abre el enlace.';
    } else if (modo === 'nueva') {
      if (pass.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
      const { error } = await sb.auth.updateUser({ password: pass });
      if (error) throw error;
      modo = 'entrar'; await cargar();
    }
  } catch (err) {
    const t = String(err.message || err);
    m.textContent = /Invalid login/i.test(t) ? 'Correo o contraseña incorrectos.'
      : /already registered/i.test(t) ? 'Ese correo ya tiene una cuenta. Ingresa con tu contraseña.'
      : /Email not confirmed/i.test(t) ? 'Primero confirma tu cuenta con el enlace que llegó a tu correo.'
      : t;
  } finally { btn.disabled = false; }
};

async function cargar() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) { perfil = null; barra(); login(true); return; }
  const { data, error } = await sb.from('perfiles').select('*').eq('id', user.id).single();
  if (error) { console.error(error); $('lMsg').textContent = 'No se pudo leer tu cuenta. Revisa que ejecutaste supabase.sql.'; login(true); return; }
  perfil = data; barra(); login(false);
}

window.Auth = {
  demo: DEMO,
  // Se llama antes de cada descarga o copia. Devuelve true si se permite.
  async permitirDescarga() {
    if (DEMO) return true;
    if (!perfil) { login(true); return false; }
    const { data, error } = await sb.rpc('usar_descarga');
    if (error) { console.error(error); window.App && App.msg('No se pudo verificar tu cuenta. Revisa tu internet.'); return false; }
    await cargar();
    if (data === true) return true;
    planes(perfil.pagado_hasta ? 'Tu plan venció. Renueva para seguir descargando.' : `Ya usaste tus ${C.PRUEBAS_GRATIS} descargas gratis. Elige un plan para seguir.`);
    return false;
  }
};

document.title = C.NOMBRE_APP;
if (DEMO) { barra(); login(false); }
else {
  sb.auth.onAuthStateChange((ev) => {
    if (ev === 'PASSWORD_RECOVERY') { modo = 'nueva'; $('lMsg').textContent = 'Escribe tu nueva contraseña.'; login(true); }
    else if (ev === 'SIGNED_IN' && modo !== 'nueva') setTimeout(cargar, 0);
  });
  sb.auth.getSession().then(({ data }) => { if (data.session) cargar(); else login(true); });
}
}
