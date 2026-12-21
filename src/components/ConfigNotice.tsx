import { AUTH_NOT_CONFIGURED_MESSAGE } from '@services/auth';

/** Aviso claro cuando Supabase aún no está configurado. */
export default function ConfigNotice() {
  return (
    <p
      role="status"
      className="bg-orange/15 rounded-control px-4 py-3 text-sm font-semibold text-navy"
    >
      {AUTH_NOT_CONFIGURED_MESSAGE}
    </p>
  );
}
