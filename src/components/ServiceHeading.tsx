import { useEffect, useRef, useState } from 'react';

export function ServiceHeading({ title }: { title: string }) {
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ status: string; url?: string }>();
  const manual = useRef<HTMLInputElement>(null);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (feedback?.url) manual.current?.focus();
  }, [feedback]);

  async function share() {
    setFeedback(undefined);
    setBusy(true);
    const url = window.location.origin + window.location.pathname;
    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: document.title, url });
          return;
        } catch (error) {
          if (error instanceof Error && error.name === 'AbortError') return;
        }
      }

      try {
        await navigator.clipboard.writeText(url);
        setFeedback({ status: 'Link copiado! Agora é só enviar para alguém.' });
      } catch {
        setFeedback({ status: 'Copie o link abaixo para compartilhar.', url });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="service-heading">
        <h1>{title}</h1>
        <button
          type="button"
          className="service-share"
          title="Compartilhar serviço"
          aria-label="Compartilhar este serviço"
          disabled={busy}
          hidden={!ready}
          onClick={share}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" />
          </svg>
        </button>
      </div>
      {feedback && (
        <div className="share-feedback">
          <p role="status">{feedback.status}</p>
          {feedback.url && (
            <label>
              Link deste serviço
              <input
                ref={manual}
                type="text"
                readOnly
                value={feedback.url}
                onFocus={(event) => event.currentTarget.select()}
              />
            </label>
          )}
        </div>
      )}
    </>
  );
}
