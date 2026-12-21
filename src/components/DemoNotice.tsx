/**
 * Aviso del modo demo sin backend (Supabase sin configurar).
 * Claramente separado del flujo real con cuenta y perfil.
 */
export default function DemoNotice() {
  return (
    <p
      role="status"
      className="bg-orange/15 rounded-control px-4 py-3 text-sm font-semibold text-navy"
    >
      Modo demo sin backend: todavía no hay cuentas conectadas, así que esta lista se
      guarda solo en este dispositivo y viaja dentro del enlace. Al conectar Supabase,
      cada persona tendrá su perfil y su lista en el servidor.
    </p>
  );
}
