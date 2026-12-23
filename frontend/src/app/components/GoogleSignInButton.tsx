import { useEffect, useRef, useState } from 'react';

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdentityApi {
  initialize: (options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }) => void;
  renderButton: (element: HTMLElement, options: Record<string, string | number>) => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentityApi } };
  }
}

let googleScriptPromise: Promise<void> | undefined;

function loadGoogleIdentityServices(): Promise<void> {
  if (window.google?.accounts.id) return Promise.resolve();
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Không tải được Google Identity Services'));
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

interface GoogleSignInButtonProps {
  onCredential: (credential: string) => void;
  disabled?: boolean;
}

export function GoogleSignInButton({ onCredential, disabled = false }: GoogleSignInButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const onCredentialRef = useRef(onCredential);
  const [unavailable, setUnavailable] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '';

  onCredentialRef.current = onCredential;

  useEffect(() => {
    if (!clientId) return;

    let cancelled = false;
    loadGoogleIdentityServices()
      .then(() => {
        if (cancelled || !buttonRef.current || !window.google) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }) => onCredentialRef.current(credential),
        });
        buttonRef.current.replaceChildren();
        window.google.accounts.id.renderButton(buttonRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: Math.min(368, buttonRef.current.clientWidth || 368),
        });
      })
      .catch(() => setUnavailable(true));

    return () => {
      cancelled = true;
      buttonRef.current?.replaceChildren();
    };
  }, [clientId]);

  if (!clientId || unavailable) {
    return (
      <button
        type="button"
        disabled
        title="Hãy cấu hình VITE_GOOGLE_CLIENT_ID để bật đăng nhập Google"
        className="w-full h-11 rounded-xl border border-gray-200 bg-gray-50 text-sm font-medium text-gray-400 disabled:cursor-not-allowed"
      >
        {clientId ? 'Không tải được đăng nhập Google' : 'Google chưa được cấu hình'}
      </button>
    );
  }

  return (
    <div
      className={`flex min-h-10 w-full justify-center overflow-hidden ${disabled ? 'pointer-events-none opacity-50' : ''}`}
      aria-label="Đăng nhập với Google"
    >
      <div ref={buttonRef} className="min-h-10 w-full" />
    </div>
  );
}
