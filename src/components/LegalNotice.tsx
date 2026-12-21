import { Link } from 'react-router-dom';
import { ROUTES } from '@constants/routes';

const linkClasses =
  'font-bold text-navy underline decoration-orange decoration-2 underline-offset-4';

/** Aviso legal bajo el botón principal de registro e ingreso. */
export default function LegalNotice() {
  return (
    <p className="text-navy/70 mt-4 text-center text-sm">
      Al continuar, aceptas los{' '}
      <Link to={ROUTES.terms} className={linkClasses}>
        términos de uso
      </Link>{' '}
      y la{' '}
      <Link to={ROUTES.privacy} className={linkClasses}>
        política de privacidad
      </Link>{' '}
      de 🎁 ahí.com™ | el regalo perfecto.
    </p>
  );
}
