import { useMemo, useState } from 'react';
import { Check, Copy, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Button from '@components/Button';
import { buttonClasses } from '@components/buttonClasses';
import {
  buildFacebookShareUrl,
  buildShareText,
  buildShareUrl,
  buildWhatsAppShareUrl,
} from '@services/wishlist';
import type { Wishlist } from '@services/wishlist';

/** Compartir: copiar, WhatsApp, Facebook, Instagram y QR local. */
export default function ShareActions({ list }: { list: Wishlist }) {
  const [copied, setCopied] = useState(false);
  const [igNotice, setIgNotice] = useState(false);
  const shareUrl = useMemo(() => buildShareUrl(list), [list]);
  const shareText = useMemo(() => buildShareText(list), [list]);
  const whatsAppUrl = useMemo(() => buildWhatsAppShareUrl(list), [list]);
  const facebookUrl = useMemo(() => buildFacebookShareUrl(list), [list]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  async function shareInstagram() {
    // Instagram no ofrece enlace web para compartir: copiamos el
    // enlace para pegarlo en historia, bio o mensaje.
    await copyLink();
    setIgNotice(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Button type="button" size="lg" onClick={copyLink}>
          {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
          {copied ? '¡Mensaje copiado!' : 'Copiar mensaje'}
        </Button>
        <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses('outline', 'lg')}>
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          WhatsApp
        </a>
        <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses('outline', 'lg')}>
          <Facebook className="h-5 w-5" aria-hidden="true" />
          Facebook
        </a>
        <Button type="button" variant="outline" size="lg" onClick={() => void shareInstagram()}>
          <Instagram className="h-5 w-5" aria-hidden="true" />
          Instagram
        </Button>
      </div>
      {igNotice && (
        <p aria-live="polite" className="rounded-control bg-lavender/10 px-4 py-3 text-sm font-semibold text-navy">
          Mensaje copiado: pégalo en tu historia, bio o mensaje de Instagram.
        </p>
      )}
      <div className="flex flex-col items-center gap-3 rounded-card border border-gray-light bg-white p-5">
        <QRCodeSVG value={shareUrl} size={176} bgColor="#FFFFFF" fgColor="#1E293B" aria-label="Código QR de tu lista" />
        <p className="text-center text-sm font-bold text-navy">
          Código QR de tu lista
          <span className="block text-xs font-semibold text-plum/60">
            Se genera en tu dispositivo, sin servicios externos.
          </span>
        </p>
      </div>
      <p className="whitespace-pre-line rounded-control bg-gray-light px-4 py-3 text-sm text-navy">{shareText}</p>
      <span aria-live="polite" className="sr-only">
        {copied ? 'Mensaje copiado al portapapeles.' : ''}
      </span>
    </div>
  );
}
