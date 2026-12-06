import React, { useId, useRef, useState, type FormEvent } from 'react';
import { getCookbookConfig } from '../cookbook.config';
import styles from './newsletter-form.module.css';

type NewsletterFormProps = {
  onSubscribed?: () => void;
};

type Status =
  | { type: 'idle' }
  | { type: 'pending' }
  | { type: 'success'; message: string }
  | { type: 'error'; message: string };

export function NewsletterForm({ onSubscribed }: NewsletterFormProps) {
  const { endpoint, honeypotName, tag } = getCookbookConfig().newsletter;
  const titleId = useId();
  const errorId = `${titleId}-error`;
  const formRef = useRef<HTMLFormElement>(null);
  const [isValid, setIsValid] = useState(false);
  const [status, setStatus] = useState<Status>({ type: 'idle' });

  const handleChange = () => {
    setIsValid(formRef.current?.checkValidity() ?? false);
    if (status.type === 'error') {
      setStatus({ type: 'idle' });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus({ type: 'pending' });

    try {
      const response = await subscribe(endpoint, new FormData(form));
      if (response.result === 'success') {
        form.reset();
        setIsValid(false);
        setStatus({ type: 'success', message: toSuccessMessage(response.msg) });
        onSubscribed?.();
      } else {
        setStatus({ type: 'error', message: toErrorMessage(response.msg) });
      }
    } catch {
      setStatus({ type: 'error', message: genericErrorMessage });
    }
  };

  const isPending = status.type === 'pending';

  return (
    <section className={styles.container} aria-labelledby={titleId}>
      <img
        className={styles.avatar}
        src="/img/younes-small.webp"
        alt="Younes Jaaidi"
        width="120"
        height="120"
      />
      <div className={styles.content}>
        <h2 className={styles.title} id={titleId}>
          <span aria-label="notification" role="img">
            🔔
          </span>
          <span> Want me to notify you when I drop new recipes?</span>
        </h2>
        {status.type === 'success' ? (
          <p className={styles.success} role="status">
            {status.message}
          </p>
        ) : (
          <form
            aria-label="Newsletter registration form"
            className={styles.form}
            onSubmit={handleSubmit}
            ref={formRef}
          >
            <div
              aria-hidden="true"
              style={{ position: 'absolute', left: '-5000px' }}
            >
              <input
                defaultValue=""
                name={honeypotName}
                tabIndex={-1}
                type="text"
              />
              <input name="tags" type="hidden" value={tag} />
            </div>
            <div className={styles.inputGroup}>
              <input
                aria-describedby={status.type === 'error' ? errorId : undefined}
                aria-invalid={status.type === 'error' ? true : undefined}
                aria-label="Email address"
                autoComplete="email"
                className={styles.input}
                disabled={isPending}
                name="EMAIL"
                onChange={handleChange}
                placeholder="i-am@curious.dev"
                required
                type="email"
              />
              <button
                className={styles.button}
                disabled={!isValid || isPending}
                type="submit"
              >
                {isPending ? 'SENDING…' : 'NOTIFY ME'}
              </button>
            </div>
            {status.type === 'error' && (
              <p className={styles.error} id={errorId} role="alert">
                {status.message}
              </p>
            )}
            <p className={styles.helperText}>
              ~1 email per month. Unsubscribe anytime.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}

interface MailchimpResponse {
  result: 'success' | 'error';
  msg: string;
}

const genericErrorMessage =
  'Something went wrong. Please try again in a moment.';

const SUBSCRIBE_TIMEOUT_MS = 10_000;

let callbackCounter = 0;

/**
 * Mailchimp's `post-json` endpoint does not allow CORS requests,
 * so we have to use JSONP.
 */
function subscribe(
  endpoint: string,
  data: FormData,
): Promise<MailchimpResponse> {
  return new Promise((resolve, reject) => {
    const callbackName = `__marmicodeNewsletter${Date.now()}_${callbackCounter++}`;
    const url = new URL(endpoint);
    data.forEach((value, key) => {
      if (typeof value === 'string') {
        url.searchParams.set(key, value);
      }
    });
    url.searchParams.set('c', callbackName);

    const script = document.createElement('script');
    const callbacks = window as unknown as Record<
      string,
      ((response: MailchimpResponse) => void) | undefined
    >;

    const cleanUp = () => {
      clearTimeout(timeout);
      delete callbacks[callbackName];
      script.remove();
    };

    const timeout = setTimeout(() => {
      cleanUp();
      reject(new Error('Newsletter subscription timed out.'));
    }, SUBSCRIBE_TIMEOUT_MS);

    callbacks[callbackName] = (response) => {
      cleanUp();
      resolve(response);
    };

    script.onerror = () => {
      cleanUp();
      reject(new Error('Newsletter subscription request failed.'));
    };
    script.src = url.toString();
    document.body.appendChild(script);
  });
}

function toSuccessMessage(msg: string): string {
  return /confirm/i.test(msg)
    ? '📬 Almost there! Check your inbox to confirm your subscription.'
    : '🎉 Thanks for subscribing! See you soon in your inbox.';
}

function toErrorMessage(msg: string): string {
  if (/already subscribed/i.test(msg)) {
    return "👌 You're already subscribed. Thanks!";
  }
  if (/too many/i.test(msg)) {
    return 'Too many signup attempts for this email. Please try again later.';
  }
  if (/email address|domain/i.test(msg)) {
    return 'This email address looks invalid. Please check it and try again.';
  }
  return genericErrorMessage;
}
