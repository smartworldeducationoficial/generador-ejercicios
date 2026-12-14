// =============================================================
//  CONFIGURACIÓN: este es el único archivo que necesitas editar
// =============================================================
window.CONFIG = {
  // 1) Datos de tu proyecto de Supabase
  //    (Supabase > Project Settings > API: "Project URL" y la clave "anon public").
  //    Mientras sigan con estos valores de ejemplo, la app funciona en
  //    "modo de prueba local": sin login y sin límite de descargas.
  SUPABASE_URL: 'https://ucdnsjbuverfegidtesg.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVjZG5zamJ1dmVyZmVnaWR0ZXNnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMTIzNjQsImV4cCI6MjExMjc4ODM2NH0.AZr9ExcZuVLW4EaNq_MI2hcZz842wDQ4I9_3rf_ZCJM',

  // 2) Nombre que verán tus clientes
  NOMBRE_APP: 'Generador de ejercicios',

  // 3) Tu WhatsApp con código de país, sin + ni espacios (Perú = 51)
  WHATSAPP: '51912200989',

  // 4) Cómo te pagan (se muestra en la ventana de planes)
  INSTRUCCIONES_PAGO: 'Escanea el QR con Yape o yapea al 912 200 989 (a nombre de Erick Geovanny Meneses Cardenas). Luego pulsa "Pedir por WhatsApp" en tu plan y envía la captura del pago. Activamos tu cuenta el mismo día.',

  // Imagen del QR de Yape que se muestra en la ventana de planes ('' para ocultarla)
  QR_PAGO: 'img/yape-qr.jpg',

  // 5) Descargas gratis por cuenta nueva.
  //    Si lo cambias, cambia también "limite" en supabase.sql (función usar_descarga).
  PRUEBAS_GRATIS: 3,

  // 6) Planes y precios en soles. "dias" es lo que dura el acceso.
  PLANES: [
    { id: 'mensual',    nombre: 'Mensual',    precio: 5,   dias: 30,  detalle: 'Para docentes y padres' },
    { id: 'trimestral', nombre: 'Trimestral', precio: 12,  dias: 90,  detalle: 'Un bimestre completo y algo más' },
    { id: 'anual',      nombre: 'Anual',      precio: 20,  dias: 365, detalle: 'Todo el año escolar' }
  ]
};
