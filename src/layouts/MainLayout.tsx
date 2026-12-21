import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '@components/Navbar';
import Footer from '@components/Footer';

/**
 * Estructura compartida por todas las páginas: Navbar + contenido + Footer.
 * Las páginas individuales (src/pages) solo se preocupan de su contenido.
 */
export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <p className="text-navy/70 py-20 text-center" aria-live="polite">
              Cargando…
            </p>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
