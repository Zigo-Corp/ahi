# ahí.com | el regalo perfecto

> No es un ecommerce. Es el lugar donde las personas expresan los regalos
> que realmente quieren recibir, para que quienes las quieren acierten
> siempre. Vendemos emociones, no productos.

El dominio real es **ahí.com** (con tilde; forma técnica punycode
`xn--ah-oja.com`). `ahi.com` sin tilde pertenece a otra persona.
Eslogan oficial, sin tilde en "el": **el regalo perfecto**.
Identidad **V3 aprobada por Rubén el 2026-12-20** (mezcla V1+V2,
corrección anti-Amazon): isotipo plano í sans serif con acento
naranja `#FF7A1A`; sobre fondo claro, cuadrado azul `#1E293B` e
í blanca, y sobre fondo oscuro se invierte (cuadrado blanco, í
azul, acento naranja) para que se vea claro, como en el cierre
del videoclip. Fondo crema,
botones lavanda-violeta `#6D5DF6`, todo el texto en Nunito.
Titular: "Haz más fácil **sorprenderte**" — una sola palabra en
minúsculas, "sorprender" en azul y "te" pegado en naranja, sin
espacio (igual "adivinarte").

## MVP fase 1 — qué funciona

- **Portada** mobile-first crema con el videoclip mudo de entrada
  (Sami + Xio³, 5 segundos, completo en 9:16 sin recorte,
  `public/media/ahi-intro.mp4`), titular V3, beneficios, cómo
  funciona y FAQ.
- **Cuenta y perfil por persona**: registro con nombre, **usuario
  único** (`ahí.com/usuario`), correo y contraseña (`/registro`),
  ingreso, recuperación de contraseña, sesión persistente y perfil
  editable (`/perfil`: bio, cumpleaños, intereses, foto y
  privacidad). Todo con Supabase Auth.
- **Crear lista** (`/crear`, requiere sesión): ocasión, fecha,
  privacidad e **ilusiones** dinámicas con descripción, "¿por qué
  lo quieres?", precio estimado, categoría, enlace, prioridad y
  nivel **Detalles / Regalos / Premium / Sueños**.
- **Mi lista** (`/mi-lista`): ver agrupada por nivel, editar,
  borrar, recordatorio de ocasión/cumpleaños y compartir por
  enlace, WhatsApp, Facebook, Instagram (copia el enlace) y **QR
  generado localmente**.
- **Privacidad** de perfil y lista: público / solo amigos / solo
  con enlace (defecto). "Solo amigos" está preparado y por ahora
  se comporta como solo con enlace, porque aún no hay contactos;
  la app lo dice con honestidad.
- **Explorar** (`/explorar`) y **perfil público** (`/:username`):
  solo perfiles públicos, sin correos y con cumpleaños solo día/mes.
- **Vista invitada** (`/l/:slug`, sin cuenta): ve las ilusiones por
  nivel, cuáles ya tienen dueño de regalo (solo sí/no, nunca quién)
  y marca **"Yo me encargo"** en secreto, o cancela lo suyo con el
  token de su dispositivo. Estado ocupado: **"Ya se encargaron"**.
  **El dueño, con su sesión iniciada, NO ve estado de reserva ni
  botón en su propio perfil ni en su enlace compartido**: solo sus
  ilusiones y el aviso de que sus invitados sí ven qué ya se
  encargaron. Así no se arruina la sorpresa.
- **Foto por ilusión**: subirla desde el teléfono (se comprime en
  el cliente a máx. 1200 px JPEG y sube al bucket `wish-images`),
  pegar la URL de una imagen, o dejar que al pegar el enlace de
  compra se lea automáticamente la foto del producto (og:image vía
  api.microlink.io; si falla, silencio y se guarda igual).
- Al registrarse, el aviso de **confirmar el correo** aparece como
  mensaje emergente centrado con botón "Entendido", sin scroll.
  La última ocasión se llama **"Cualquier ocasión"**.
- **Secreto garantizado en la base de datos**: la tabla
  `reservations` tiene RLS sin ninguna política de lectura directa;
  ni el dueño ni un invitado pueden leerla. Solo existen RPC
  `security definer` que devuelven estados.

### Modo demo sin backend

Si faltan `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, la app
compila igual y funciona en **modo demo claramente separado**: las
pantallas de auth muestran el aviso de configuración pendiente y el
flujo crear → compartir → reservar corre en localStorage con la
lista codificada dentro del enlace. En demo las reservas viven solo
en el dispositivo de quien reserva. Al conectar Supabase, el flujo
real con cuentas y slug corto toma el control automáticamente.

## Stack

React 19 · Vite 6 · TypeScript · TailwindCSS 3 · React Router ·
Framer Motion · Lucide Icons · Supabase (Auth + Postgres + RLS) ·
ESLint · Prettier · Cloudflare Pages

## Arquitectura

```
src/
  components/   UI reutilizable (Button, Navbar, Hero, wishlist/...)
  layouts/      Navbar + Outlet + Footer
  pages/        Home, CreateList, MyList, SharedList, Register,
                Login, ForgotPassword, NewPassword, Profile,
                Explore, PublicProfile
  context/      AuthContext (sesión + perfil)
  services/     Única puerta de datos: auth.ts, wishlistRemote.ts,
                wishlist.ts (tipos + demo local)
  lib/          Cliente Supabase (null si no está configurado)
  router/       Rutas; /crear, /mi-lista y /perfil protegidas
  constants/    Rutas y copy de marca
  styles/       Tokens V3 aprobada (globals.css)
supabase/
  migrations/   0001_ahi_mvp.sql (tablas, RLS, RPC, bucket fotos)
                0002_ahi_imagenes.sql (foto por ilusión, idempotente)
                0003_dueno_sin_reservas.sql (dueño sin estado de reserva, idempotente)
public/
  media/        Videoclip de entrada + poster
  brand/        Isotipo í plano + logotipos V3
```

**Regla de oro:** un componente nunca decide de dónde vienen los
datos (eso es `services/`) ni qué color hexadecimal usar (eso son
las variables CSS en `styles/globals.css`).

## Correr en local

```bash
npm install
cp .env.example .env   # completar Supabase (ver abajo) o dejar vacío = demo
npm run dev            # http://localhost:5173
npm run build          # type-check + build en dist/
npm run lint
npm run preview
```

## Conectar Supabase — pasos exactos para Rubén

> Importante: crear un proyecto **nuevo y exclusivo para Ahí**.
> No usar el proyecto de Zigo Ride.

1. Entrar a [supabase.com](https://supabase.com) con tu cuenta y
   tocar **New project**.
2. Nombre: `ahi` (o `ahi-com`). Elegir una contraseña de base de
   datos fuerte y guardarla en tu gestor de contraseñas (no va en
   el código ni en el chat). Región: la más cercana (ej. East US).
   Crear el proyecto y esperar a que termine de aprovisionar.
3. En el menú izquierdo, abrir **SQL Editor** → **New query**.
   Pegar **todo** el contenido de
   `supabase/migrations/0001_ahi_mvp.sql` y tocar **Run**. Debe
   terminar sin errores. Es **una sola migración inicial limpia**
   para proyecto nuevo: crea `profiles` (username único, bio,
   cumpleaños, intereses, privacidad), `wishlists` (privacidad),
   `wishes` (descripción, por-qué, precio, categoría, nivel),
   `reservations`, el trigger de perfil, RLS y las RPC
   (`username_available`, `guest_wishlist`, `reserve_wish`,
   `cancel_reservation`, `public_profiles`, `public_profile`).
4. Ir a **Project Settings → API** y copiar:
   - **Project URL** → va en `VITE_SUPABASE_URL`
   - **anon public key** → va en `VITE_SUPABASE_ANON_KEY`
     (es pública por diseño; la seguridad la dan las políticas RLS.
     Nunca copies la `service_role` key al front ni al chat).
5. Pegar esos dos valores en tu archivo `.env` local (y, cuando se
   despliegue, en las variables de entorno de Cloudflare Pages).
   Reiniciar `npm run dev`.
6. Configurar las URLs de Auth en **Authentication → URL
   Configuration**:
   - **Site URL**: `https://xn--ah-oja.com`
   - **Redirect URLs** (una por línea):
     - `http://localhost:5173/**`
     - `https://xn--ah-oja.com/**`
   Esto permite los enlaces de confirmación de correo y de
   recuperación de contraseña.
7. En **Authentication → Providers → Email**, dejar activado
   correo + contraseña. Decide si exiges confirmar el correo
   (**Confirm email**): activado es más seguro; la app ya maneja
   ambos casos y avisa cuando hay que confirmar.
8. Probar de punta a punta: registrarte en `/registro` con un
   usuario único, completar tu perfil en `/perfil`, crear tu lista
   en `/crear`, abrir el enlace `/l/:slug` en una ventana privada
   (invitado, sin cuenta), marcar "Yo me encargo" y comprobar que
   otro invitado ve "Ya se encargaron" sin saber quién, que tú como
   dueño no ves ninguna reserva en `/mi-lista`, que puedes cancelar
   tu reserva desde el mismo dispositivo, y que ingreso, salida y
   recuperación de contraseña funcionan. Si haces público tu perfil
   y tu lista, verifica también `/explorar` y `ahí.com/tu-usuario`.

## Modelo de datos (resumen)

- `profiles` — `username` único (sin nombres reservados de rutas),
  `display_name`, `avatar_url`, `bio`, `birthday`, `interests`,
  `privacy` (`public`/`friends`/`link`, defecto `link`). Creado por
  trigger al registrarse; cada quien lee/edita solo el suyo.
- `wishlists` — `owner_id`, `slug` único, `title`, `occasion`,
  `event_date`, `privacy`. Dueño CRUD; lectura directa solo si
  `privacy='public'` (las de enlace no se pueden enumerar por API).
- `wishes` — `description`, `why`, `estimated_price`, `category`,
  `level` (`detalles`/`regalos`/`premium`/`suenos`), `url`,
  `image_url`, `priority`, `sort_order`. Fotos en el bucket
  público `wish-images` (lectura pública; cada dueño escribe solo
  en su carpeta `<uid>/...`).
- `reservations` — `wish_id` único, `reserver_name` opcional y
  `guest_token_hash`. Sin políticas directas: solo RPC.

## Actualizar un proyecto Supabase que ya existe (orden)

1. **Primero SQL**: en **SQL Editor**, pegar y correr completo
   `supabase/migrations/0002_ahi_imagenes.sql`. Es idempotente
   (se puede correr más de una vez): agrega `wishes.image_url`,
   crea el bucket `wish-images` con sus políticas y actualiza las
   RPC `guest_wishlist`/`public_profile` para devolver
   `image_url` y `owner_id`.
2. **Después desplegar** el código nuevo. El código tolera que
   0002 aún no exista (guardar/leer reintenta sin `image_url`),
   pero la foto y el ocultamiento de reservas al dueño necesitan
   la migración corrida.

## Despliegue (cuando Rubén lo autorice)

Cloudflare Pages conectado al repo, build `npm run build`, salida
`dist`, variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y
`VITE_SITE_URL=https://xn--ah-oja.com`. El dominio personalizado es
**ahí.com** (con tilde). `public/_redirects` ya resuelve las rutas
de React Router.

## Siguientes pasos

- Conectar el proyecto Supabase de Ahí (pasos de arriba) y probar
  auth real de punta a punta.
- Videoclip estilo Pixar como evolución del actual semi-realista.
- Páginas legales (privacidad/términos) antes de abrir al público.
- PWA completa (service worker + iconos 192/512) y tests.

## Licencia

Privado — todos los derechos reservados.
