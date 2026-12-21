# services/

Esta carpeta es la única puerta de entrada/salida de datos de la app.

**Regla:** ningún componente o página llama directamente a Supabase,
`fetch`, o cualquier API externa. Siempre a través de una función
exportada desde aquí.

- `auth.ts` — Supabase Auth (registro con nombre/correo/contraseña,
  ingreso, salida, recuperación) y perfil (`public.profiles`).
- `wishlistRemote.ts` — listas contra Supabase: el dueño CRUD de su
  lista (RLS), el invitado sin cuenta usa RPC `guest_wishlist`,
  `reserve_wish` y `cancel_reservation`. El dueño nunca puede leer
  las reservas.
- `wishlist.ts` — tipos compartidos y modo demo local sin backend
  (localStorage + lista codificada en el enlace), claramente
  separado del flujo real.
