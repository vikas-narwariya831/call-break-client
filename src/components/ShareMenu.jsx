import React, { useId, useRef, useState } from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';
import { inviteUrl, shareDestinations } from '../utils/share';
import { useLanguage } from '../context/LanguageContext';

export function ShareMenu({ roomId, label = 'Share', title = 'Share table invite', text }) {
  const { t } = useLanguage();
  const dialog = useRef(null);
  const linkField = useRef(null);
  const headingId = useId();
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const url = inviteUrl(roomId);
  const message = text ?? t('Join my Call Break table!');
  const shareTitle = t('Call Break');

  function openShareMenu() {
    setStatus('');
    setCopied(false);
    dialog.current.showModal();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setStatus('Link copied.');
    } catch {
      setCopied(false);
      linkField.current?.focus();
      linkField.current?.select();
      setStatus('Link selected. Copy it from the field above.');
    }
  }

  async function shareWithApps() {
    try {
      await navigator.share({ title: shareTitle, text: message, url });
    } catch (error) {
      if (error.name !== 'AbortError') setStatus('Choose a share option below or copy the link.');
    }
  }

  return (
    <>
      <button type="button" className="hud-chip" onClick={openShareMenu} aria-haspopup="dialog">
        <Share2 className="h-4 w-4 text-emerald-300" aria-hidden="true" /> {t(label)}
      </button>
      <dialog ref={dialog} className="share-dialog bid-panel" aria-labelledby={headingId}
        onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}>
        <div className="p-4 text-left sm:p-5">
          <header className="mb-4 flex items-center justify-between gap-3">
            <h2 id={headingId} className="text-lg font-bold text-amber-100">{t(title)}</h2>
            <button type="button" className="hud-chip" aria-label={t('Close share options')}
              onClick={() => dialog.current.close()}><X className="h-4 w-4" /></button>
          </header>
          <input ref={linkField} className="share-link-field" aria-label={t('Table invite link')} value={url} readOnly
            onClick={event => event.currentTarget.select()} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="brass-button inline-flex items-center gap-2 px-4 py-2 text-sm" onClick={copyLink}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {t(copied ? 'Copied' : 'Copy link')}
            </button>
            {typeof navigator.share === 'function' && (
              <button type="button" className="hud-chip" onClick={shareWithApps}>
                <Share2 className="h-4 w-4" /> {t('More apps')}
              </button>
            )}
          </div>
          <p className="mt-1 min-h-5 text-xs text-amber-100" role="status">{t(status)}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {shareDestinations(url, message, shareTitle).map(([name, href]) => (
              <a key={name} className="hud-chip justify-center hover:border-amber-400"
                href={href} target={name === 'Email' ? undefined : '_blank'} rel="noopener noreferrer">
                {t(name)}
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
