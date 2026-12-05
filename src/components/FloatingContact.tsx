import { contact } from '../config/site';
import { whatsappUrl } from '../services/contact';
import { useFloatingContact } from '../hooks/useFloatingContact';

export function FloatingContact() {
  const hidden = useFloatingContact();
  return (
    <a
      className={hidden ? 'floating-contact is-hidden' : 'floating-contact'}
      href={whatsappUrl(contact.introMessage)}
      target="_blank"
      rel="noopener"
      aria-label="Conversar com a Resets no WhatsApp"
    >
      <svg
        viewBox="0 0 24 24"
        width="28"
        height="28"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <path d="M4 20l1.4-4.2A8 8 0 1 1 9.5 19L4 20z" />
        <path d="M9 8c0 4 3 7 6 7l1-2-2-1-1 1-2-2 1-1-1-2z" />
      </svg>
    </a>
  );
}
