import { cn } from '@utils/cn';
import type { ButtonSize, ButtonVariant } from '@components/Button';

const variantStyles: Record<ButtonVariant, string> = {
  // V3: botones lavanda-violeta; naranja solo firma/acentos.
  primary: 'bg-lavender text-white hover:brightness-110 shadow-premium',
  secondary: 'bg-white text-navy border border-navy/20 hover:bg-gray-light',
  outline: 'bg-white text-navy border border-navy/25 hover:bg-gray-light',
  ghost: 'bg-transparent text-navy hover:bg-lavender/10',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-base',
  lg: 'h-14 px-8 text-lg',
};

/** Clases compartidas por Button y ButtonLink. */
export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string
): string {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-sans font-bold transition-all duration-300 ease-premium',
    variantStyles[variant],
    sizeStyles[size],
    className
  );
}
