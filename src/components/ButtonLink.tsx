import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@components/buttonClasses';
import type { ButtonSize, ButtonVariant } from '@components/Button';

interface ButtonLinkProps {
  to: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/** Enlace con apariencia de botón para navegación interna (CTA). */
export default function ButtonLink({
  to,
  children,
  variant = 'primary',
  size = 'md',
  className,
}: ButtonLinkProps) {
  return (
    <Link to={to} className={buttonClasses(variant, size, className)}>
      {children}
    </Link>
  );
}
