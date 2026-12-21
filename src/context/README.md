# context/

Estado global de React (vía `createContext`), reservado para estado
que de verdad necesitan **muchos** componentes no relacionados.

Hoy vive aquí `AuthContext`: sesión persistente de Supabase Auth
(correo + contraseña), perfil de la persona registrada y acciones
de registro, ingreso, salida, recuperación de contraseña y edición
de perfil. Si Supabase no está configurado, `configured` es false
y la app funciona en modo demo local sin romperse.

**No usar Context para:** estado local de un formulario o de una
sección — eso es `useState` dentro del propio componente.
