import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { inviteUrl } from '../utils/share';
import { ShareMenu } from './ShareMenu';
import { useLanguage } from '../context/LanguageContext';

function makeCard(score, won, roomId, t) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  const felt = ctx.createRadialGradient(540, 640, 80, 540, 640, 900);
  felt.addColorStop(0, '#125337');
  felt.addColorStop(1, '#06180f');
  ctx.fillStyle = felt;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = '#d6a953';
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, 1000, 1270);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d6a953';
  ctx.font = '150px serif';
  ctx.fillText('♠', 540, 300);
  ctx.font = 'bold 52px serif';
  ctx.fillText(t('Call Break').toUpperCase(), 540, 412);
  ctx.fillStyle = '#fff5d9';
  ctx.font = 'bold 230px sans-serif';
  ctx.fillText(String(score), 540, 710);
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(t(won ? 'points · winner' : 'points').toUpperCase(), 540, 788);
  ctx.font = 'bold 47px sans-serif';
  ctx.fillText(t(won ? 'Think you can beat me?' : 'Play the next game with me?'), 540, 975, 930);
  ctx.fillStyle = '#f0cc85';
  ctx.font = '32px sans-serif';
  ctx.fillText(inviteUrl(roomId), 540, 1130, 910);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

export function ResultShare({ result, roomId }) {
  const { language, t } = useLanguage();
  const [error, setError] = useState('');
  const [image, setImage] = useState(null);
  const { score, won } = result;
  const message = t(won ? 'I won Call Break with {score} points! Think you can beat me?' : 'I scored {score} points in Call Break. Play the next game with me?', { score });
  const card = image?.language === language ? image.file : null;

  useEffect(() => {
    let active = true;
    makeCard(score, won, roomId, t).then(blob => {
      if (!active) return;
      if (blob) setImage({ language, file: new File([blob], 'call-break-result.png', { type: blob.type }) });
      else setError('Could not create the status card.');
    }).catch(() => {
      if (active) setError('Could not create the status card.');
    });
    return () => { active = false; };
  }, [score, won, roomId, language, t]);

  async function shareCard() {
    if (!card) return;
    setError('');
    try {
      if (navigator.canShare?.({ files: [card] })) {
        await navigator.share({ files: [card], text: `${message} ${inviteUrl(roomId)}` });
        return;
      }
      const url = URL.createObjectURL(card);
      const link = document.createElement('a');
      link.href = url;
      link.download = card.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      if (err.name !== 'AbortError') setError('Could not share the card. Try again.');
    }
  }

  return (
    <div className="mt-4 rounded-2xl border border-emerald-400/25 bg-emerald-950 p-3 text-center">
      <p className="text-sm font-bold text-amber-100">
        {score} {t('points')} · {t(won ? 'Think you can beat me?' : 'Play the next game with me?')}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <ShareMenu roomId={roomId} label="Share result" title="Share match result" text={message} />
        <button type="button" onClick={shareCard} disabled={!card} className="hud-chip">
          <Download className="h-4 w-4" /> {t(!card && !error ? 'Preparing card…' : 'Status card')}
        </button>
      </div>
      {error && <p role="status" className="mt-2 text-xs text-rose-300">{t(error)}</p>}
    </div>
  );
}
