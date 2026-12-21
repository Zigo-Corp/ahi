import { useEffect, useState } from 'react';
import { Download, Share, SquarePlus } from 'lucide-react';
import Modal from '@components/Modal';
import Button from '@components/Button';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function isIOS(): boolean {
  const ua = window.navigator.userAgent;
  return (
    /iPhone|iPad|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' &&
      window.navigator.maxTouchPoints > 1)
  );
}

/**
 * Botón "Instalar app" (PWA).
 * - Android/Chrome: captura beforeinstallprompt y lanza el nativo.
 * - iPhone/iPad Safari: modal con pasos (Compartir → Agregar a
 *   pantalla de inicio → Agregar), porque iOS no ofrece prompt.
 * - Se oculta si ya está instalada o si no hay forma de instalar.
 */
export default function InstallApp({
  variant = 'header',
}: {
  variant?: 'header' | 'footer';
}) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [ios] = useState(() => typeof window !== 'undefined' && isIOS());
  const [installed, setInstalled] = useState(
    () => typeof window !== 'undefined' && isStandalone()
  );
  const [showIosSteps, setShowIosSteps] = useState(false);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed || (!deferred && !ios)) return null;

  async function handleClick() {
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice.catch(() => null);
      if (choice?.outcome === 'accepted') setInstalled(true);
      setDeferred(null);
    } else {
      setShowIosSteps(true);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={
          variant === 'footer'
            ? 'hover:text-orange inline-flex items-center gap-1.5 font-semibold'
            : 'text-navy hover:text-lavender inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold transition-colors'
        }
      >
        <Download size={16} aria-hidden="true" />
        Instalar app
      </button>
      <Modal open={showIosSteps} onClose={() => setShowIosSteps(false)}>
        <img
          src="/brand/icon-192.png"
          alt=""
          className="mx-auto h-16 w-16 rounded-2xl"
        />
        <h2 className="text-navy mt-4 text-xl font-extrabold">
          Instala ahí.com en tu iPhone
        </h2>
        <ol className="text-navy/80 mt-4 space-y-3 text-left text-sm font-semibold">
          <li className="flex items-start gap-2">
            <Share size={18} className="text-lavender mt-0.5 shrink-0" />
            <span>
              1. Toca <strong>Compartir</strong>, el cuadro con la flecha
              hacia arriba, abajo en Safari.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <SquarePlus size={18} className="text-lavender mt-0.5 shrink-0" />
            <span>
              2. Baja y toca <strong>Agregar a pantalla de inicio</strong>.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Download size={18} className="text-lavender mt-0.5 shrink-0" />
            <span>
              3. Toca <strong>Agregar</strong>. El icono í queda en tu
              pantalla, como una app.
            </span>
          </li>
        </ol>
        <Button
          type="button"
          className="mt-6 w-full"
          onClick={() => setShowIosSteps(false)}
        >
          Entendido
        </Button>
      </Modal>
    </>
  );
}
