import { contact } from '../config/site';
import { trackEvent } from '../services/analytics';
import { whatsappUrl } from '../services/contact';
import { useFloatingContact } from '../hooks/useFloatingContact';

export function FloatingContact({
  contextMessage,
  contextLabel = 'Fale no WhatsApp',
  source = 'floating_home',
}: {
  contextMessage?: string;
  contextLabel?: string;
  source?: string;
}) {
  const hidden = useFloatingContact();
  const message = contextMessage ?? contact.introMessage;

  return (
    <a
      className={hidden ? 'floating-contact is-hidden' : 'floating-contact'}
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Conversar com a Resets no WhatsApp — ${contextLabel}`}
      onClick={() => trackEvent('whatsapp_click', { source })}
    >
      <span className="floating-contact__label" aria-hidden="true">
        {contextLabel}
      </span>
      <span className="floating-contact__icon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <path d="M4 20l1.4-4.2A8 8 0 1 1 9.5 19L4 20z" />
          <path d="M9 8c0 4 3 7 6 7l1-2-2-1-1 1-2-2 1-1-1-2z" />
        </svg>
      </span>
    </a>
  );
}
