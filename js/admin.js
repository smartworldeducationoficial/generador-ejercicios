// Panel de administradora: ver usuarios, activar planes y ver pagos.
{
const C = window.CONFIG;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fecha = d => d ? new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
let usuarios = [], pagos = [];

if (!C.SUPABASE_URL || C.SUPABASE_URL.includes('TU-PROYECTO')) {
  document.body.insertAdjacentHTML('beforeend', '<main class="adm"><p>Primero configura Supabase en <b>config.js</b> (mira el README).</p></main>');
} else {
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);

  const estado = u => {
    if (u.pagado_hasta && new Date(u.pagado_hasta) > new Date()) return `<span class="ok">Activo</span> hasta ${fecha(u.pagado_hasta)}${u.plan ? ` · ${esc(u.plan)}` : ''}`;
    if (u.pagado_hasta) return `<span class="no">Vencido</span> el ${fecha(u.pagado_hasta)}`;
    return `Prueba gratis · usó ${u.descargas_gratis} de ${C.PRUEBAS_GRATIS}`;
  };

  function pintar() {
    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '');
    const q = norm($('buscar').value);
    const lista = usuarios.filter(u => !q || [u.email, u.nombre, u.telefono].some(x => norm(x).includes(q)));
    $('total').textContent = q ? `${lista.length} de ${usuarios.length} usuarios` : `${usuarios.length} usuarios`;
    $('usuarios').innerHTML = lista.map(u => `<tr>
      <td><b>${esc(u.email)}</b><br>${esc(u.nombre || '')}${u.telefono ? ` · ${esc(u.telefono)}` : ''}<br><span class="hint">Registrado ${fecha(u.creado)}</span></td>
      <td>${estado(u)}</td>
      <td><div class="acc">${C.PLANES.map(p => `<button type="button" class="btn" data-u="${u.id}" data-p="${esc(p.id)}">+ ${esc(p.nombre)} (S/ ${esc(p.precio)})</button>`).join('')}
      ${u.pagado_hasta && new Date(u.pagado_hasta) > new Date() ? `<button type="button" class="btn" data-quitar="${u.id}">Quitar acceso</button>` : ''}</div></td></tr>`).join('')
      || '<tr><td colspan="3">No hay usuarios con esa búsqueda.</td></tr>';
    $('pagos').innerHTML = pagos.map(p => `<tr><td>${fecha(p.fecha)}</td><td>${esc(p.email)}</td><td>${esc(p.plan)}</td><td>S/ ${esc(Number(p.monto).toFixed(2))}</td></tr>`).join('')
      || '<tr><td colspan="4">Aún no hay pagos.</td></tr>';
    const ahora = new Date(), mes = pagos.filter(p => { const d = new Date(p.fecha); return d.getMonth() === ahora.getMonth() && d.getFullYear() === ahora.getFullYear(); });
    const activos = usuarios.filter(u => u.pagado_hasta && new Date(u.pagado_hasta) > ahora).length;
    $('cifras').innerHTML = [
      [usuarios.length, 'usuarios registrados'],
      [activos, 'con plan activo'],
      ['S/ ' + mes.reduce((s, p) => s + Number(p.monto), 0).toFixed(2), 'cobrado este mes'],
      [mes.length, 'pagos este mes']
    ].map(([v, t]) => `<div><b>${esc(v)}</b><span>${t}</span></div>`).join('');
  }

  async function cargar() {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { $('login').hidden = false; $('panel').hidden = true; return; }
    const { data: yo } = await sb.from('perfiles').select('es_admin,email').eq('id', user.id).single();
    $('cuenta').innerHTML = `<span>${esc(user.email)}</span><span class="acc"><a class="btn" href="index.html">Ir al generador</a><button type="button" class="btn" id="salir">Salir</button></span>`;
    $('salir').onclick = async () => { await sb.auth.signOut(); location.reload(); };
    if (!yo || !yo.es_admin) { $('login').hidden = true; $('panel').hidden = false; $('panel').innerHTML = '<p>Esta cuenta no es administradora. Revisa el paso 4 del README.</p>'; return; }
    $('login').hidden = true; $('panel').hidden = false;
    const [u, p] = await Promise.all([
      sb.from('perfiles').select('*').order('creado', { ascending: false }).limit(1000),
      sb.from('pagos').select('*').order('fecha', { ascending: false }).limit(100)
    ]);
    usuarios = u.data || []; pagos = p.data || [];
    pintar();
  }

  $('buscar').addEventListener('input', pintar);
  $('usuarios').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const u = usuarios.find(x => x.id === (b.dataset.u || b.dataset.quitar));
    const plan0 = C.PLANES.find(x => x.id === b.dataset.p);
    if (!confirm(plan0 ? `¿Activar plan ${plan0.nombre} (S/ ${plan0.precio}, ${plan0.dias} días) para ${u.email}?` : `¿Quitar el acceso de ${u.email}?`)) return;
    b.disabled = true;
    if (b.dataset.p) {
      const plan = C.PLANES.find(x => x.id === b.dataset.p);
      const { error } = await sb.rpc('activar_acceso', { usuario: u.id, dias: plan.dias, nombre_plan: plan.nombre, monto: plan.precio });
      if (error) alert('No se pudo activar: ' + error.message);
    } else {
      const { error } = await sb.rpc('quitar_acceso', { usuario: u.id });
      if (error) alert('No se pudo quitar: ' + error.message);
    }
    await cargar();
  });

  $('lForm').onsubmit = async e => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithPassword({ email: $('lEmail').value.trim(), password: $('lPass').value });
    $('lMsg').textContent = error ? 'Correo o contraseña incorrectos.' : '';
    if (!error) cargar();
  };
  cargar();
}
}
