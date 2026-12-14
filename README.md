# Generador de ejercicios

Web para crear fichas de práctica y evaluaciones de Matemáticas (Inicial, Primaria y Secundaria) y descargarlas en PDF. Tiene cuentas de usuario, prueba gratis, activación manual por WhatsApp y un panel de administradora.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
|---|---|
| `config.js` | **Lo único que necesitas editar**: Supabase, tu WhatsApp, precios y planes |
| `index.html` | La app que usan tus clientes |
| `admin.html` | Tu panel para activar cuentas (solo entra la administradora) |
| `supabase.sql` | Crea la base de datos (se ejecuta una sola vez en Supabase) |
| `js/generadores.js` | Los 23 temas y cómo se crean los ejercicios de cada grado |
| `js/app.js` | Pantalla, vista previa y creación del PDF |
| `js/auth.js` | Login, prueba gratis y ventana de planes |
| `js/admin.js` | Lógica del panel |
| `css/estilos.css` | Colores y diseño |
| `manifest.json`, `sw.js`, `icons/` | Permiten instalarla en el celular como app |

---

## Paso 1. Abrirla en tu computadora

1. Instala **Visual Studio Code** (gratis): https://code.visualstudio.com
2. En VS Code ve a Extensiones, busca **Live Server** e instálala.
3. Menú **Archivo > Abrir carpeta** y elige la carpeta `generador-ejercicios`.
4. Clic derecho en `index.html` y elige **Open with Live Server**. Se abre en tu navegador.

Mientras `config.js` tenga los valores de ejemplo, la app funciona en **modo de prueba local**: sin login y sin límites. Así puedes probarla y cambiarla tranquila.

> Otra forma, si tienes Python: abre una terminal en la carpeta y escribe `python -m http.server 8000`, luego entra a http://localhost:8000

## Paso 2. Crear la base de datos en Supabase (gratis)

1. Crea una cuenta en https://supabase.com y pulsa **New project**. Ponle un nombre, una contraseña y elige la región más cercana (por ejemplo, São Paulo).
2. Cuando termine de crearse, entra a **SQL Editor > New query**, pega todo el contenido de `supabase.sql` y pulsa **Run**. Debe decir *Success*.
3. Ve a **Project Settings > API** y copia:
   - **Project URL**
   - La clave **anon public**
4. Pégalas en `config.js`, en `SUPABASE_URL` y `SUPABASE_ANON_KEY`. (La clave *anon* es pública, está bien que vaya en la página. **Nunca** pongas la clave `service_role`.)

**Recomendado:** en **Authentication > Sign In / Providers > Email**, desactiva **Confirm email**. Así tus clientes entran apenas se registran. Si lo dejas activado, Supabase gratis solo envía pocos correos por hora.

## Paso 3. Poner tus datos en `config.js`

- `WHATSAPP`: tu número con 51 delante, sin espacios. Ejemplo: `51987654321`.
- `INSTRUCCIONES_PAGO`: tu número de Yape o Plin y tu nombre.
- `PLANES`: nombres, precios en soles y días de cada plan.
- `PRUEBAS_GRATIS`: cuántas descargas gratis tiene una cuenta nueva. Si lo cambias, cambia también `limite` en `supabase.sql` (o ejecuta en el SQL Editor solo la función `usar_descarga` con el número nuevo).

## Paso 4. Convertirte en administradora

1. Abre la app y **crea tu cuenta** con tu correo.
2. En Supabase, **SQL Editor**, ejecuta (con tu correo):
   ```sql
   update public.perfiles set es_admin = true where email = 'tu-correo@gmail.com';
   ```
3. Recarga la app. Verás el botón **Panel**, o entra directo a `admin.html`.

## Cómo vendes, día a día

1. El cliente se registra y usa sus descargas gratis.
2. Cuando se le acaban, la app le muestra los planes con el botón **Pedir por WhatsApp**. Te llega un mensaje con su correo y el plan.
3. Te paga por Yape o Plin y te manda la captura.
4. Entras al **Panel**, buscas su correo y pulsas **+ Mensual** (o el plan que pagó). Queda activo al instante, y el pago se anota en "Últimos pagos" con el total del mes.
5. Si renueva antes de vencer, los días se suman a los que le quedaban.

## Paso 5. Publicarla en internet (gratis)

**Opción fácil: Netlify (arrastrar y soltar)**
1. Crea una cuenta en https://app.netlify.com
2. Ve a **Add new site > Deploy manually** y arrastra la carpeta `generador-ejercicios` completa.
3. Te da una dirección como `https://nombre-al-azar.netlify.app`. Puedes cambiarla en **Site configuration > Change site name**.
4. En Supabase, **Authentication > URL Configuration**, pon esa dirección en **Site URL**. (Sirve para los correos de "olvidé mi contraseña".)
5. Cada vez que cambies algo, vuelve a arrastrar la carpeta en **Deploys**.

**Opción GitHub Pages:** sube la carpeta a un repositorio y activa *Settings > Pages*. Puedo ayudarte con esto si conectas tu GitHub.

**Dominio propio (opcional):** puedes comprar un `.com` o `.pe` y conectarlo en Netlify, en *Domain management*.

## Instalarla en el celular

Al abrir la web en Chrome (Android) aparece **Instalar app** o **Agregar a pantalla de inicio**. En iPhone, en Safari: **Compartir > Agregar a inicio**. Queda con su ícono, como una app.

Si más adelante quieres una APK para Play Store, https://www.pwabuilder.com la genera a partir de la dirección de tu web.

## Cuando hagas cambios

- Sube el número en `sw.js` (`ejercicios-v1` → `ejercicios-v2`) para que los celulares con la app instalada reciban la versión nueva.
- Para agregar o cambiar temas, edita `js/generadores.js`. Cada tema tiene `min` y `max` (grados donde aparece: 0 = Inicial, 1–6 = Primaria, 7–11 = Secundaria) y una función que crea un ejercicio.

## Bueno saber

- **Supabase gratis** pausa el proyecto si pasa una semana sin que nadie lo use. Se reactiva con un clic en su página. Con clientes usándolo a diario no pasa.
- **Seguridad:** nadie puede activarse su propio plan; solo tu cuenta de administradora puede hacerlo, y la base de datos lo verifica. Los ejercicios se crean en el navegador, así que una persona con conocimientos técnicos podría saltarse el límite de descargas gratis. Para empezar a vender esto es suficiente. Si crece, se puede mover la creación del PDF al servidor.
- **Formalidad:** si vas a vender de forma constante, te conviene tener RUC para emitir boletas.
