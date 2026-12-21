import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@utils/cn';
import { buttonClasses } from '@components/buttonClasses';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/**
 * Botón base del sistema de diseño. Todo botón del producto pasa por
 * aquí para que un ajuste de marca sea un cambio en un solo archivo.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={buttonClasses(
        variant,
        size,
        cn('disabled:cursor-not-allowed disabled:opacity-50', className)
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
