/**
 * Identidad V3 aprobada: isotipo plano í sans serif con acento
 * naranja #FF7A1A. Sobre fondo claro: cuadrado azul #1E293B e í
 * blanca. Sobre fondo oscuro se invierte para que se vea claro:
 * cuadrado blanco e í azul, acento naranja siempre (regla de
 * Rubén, 2026-12-20; así va en el cierre del videoclip).
 * Logotipo ahí en azul con el acento de la í en naranja. Sin
 * letra "a" tipo Amazon, sin pin, sin serifas. Todo en Nunito.
 */
export function Isotipo({
  className = 'h-10 w-10',
  dark = false,
}: {
  className?: string;
  /** true cuando va sobre fondo oscuro: cuadrado blanco, í azul. */
  dark?: boolean;
}) {
  return (
    <svg viewBox="0 0 512 512" className={className} role="img" aria-label="ahí.com">
      <rect width="512" height="512" rx="110" fill={dark ? '#FFFFFF' : '#1E293B'} />
      <rect x="221" y="215" width="70" height="195" rx="35" fill={dark ? '#1E293B' : '#FFFFFF'} />
      <line x1="198" y1="166" x2="314" y2="100" stroke="#FF7A1A" strokeWidth="52" strokeLinecap="round" />
    </svg>
  );
}

export default function BrandLogo({
  dark = false,
  withTagline = false,
  trademark = false,
  headerFineTune = false,
  className = '',
}: {
  dark?: boolean;
  withTagline?: boolean;
  trademark?: boolean;
  /** Ajustes al píxel pedidos por Rubén solo para el encabezado. */
  headerFineTune?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Isotipo className="h-11 w-11 shrink-0" dark={dark} />
      <span className="flex flex-col leading-none">
        <span className={`font-sans text-3xl font-black tracking-tight ${dark ? 'text-white' : 'text-navy'} ${headerFineTune ? 'translate-y-[2px]' : ''}`}>
          ah<span className="relative inline-block">ı<span aria-hidden="true" className={`absolute left-1/2 ${headerFineTune ? 'top-0' : 'top-[-1px]'} h-1.5 w-4 -translate-x-[calc(33.333%+1px)] -rotate-[30deg] rounded-full bg-orange`} /></span>
          <span className={dark ? 'text-orange' : 'text-lavender'}>.com</span>
          {trademark && <sup className={`ml-0.5 align-super text-[0.45em] font-extrabold ${headerFineTune ? 'inline-block -translate-x-[4px] translate-y-[5px]' : ''}`}>™</sup>}
        </span>
        {withTagline && (
          <span className={`mt-1 font-sans text-sm font-bold text-orange ${headerFineTune ? '-translate-y-[5px]' : ''}`}>el regalo perfecto</span>
        )}
      </span>
    </span>
  );
}

/** "sorprenderte": una sola palabra en minúsculas, sin espacio;
 * "sorprender" en azul y "te" pegado en naranja (V3 aprobada). */
export function Sorprenderte({ dark = false }: { dark?: boolean }) {
  return (
    <span>
      <span className={dark ? 'text-white' : 'text-navy'}>sorprender</span>
      <span className="text-orange">te</span>
    </span>
  );
}

export function Regalarte({ dark = false }: { dark?: boolean }) {
  return (
    <span>
      <span className={dark ? 'text-white' : 'text-navy'}>regalar</span>
      <span className="text-orange">te</span>
    </span>
  );
}

export function Adivinarte({ dark = false }: { dark?: boolean }) {
  return (
    <span>
      <span className={dark ? 'text-white' : 'text-navy'}>adivinar</span>
      <span className="text-orange">te</span>
    </span>
  );
}
