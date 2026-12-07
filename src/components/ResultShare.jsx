import React, { useEffect, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { inviteUrl, resultMessage, whatsappUrl } from '../utils/share';

function makeCard(score, won, roomId) {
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
  ctx.fillText('CALL BREAK', 540, 412);
  ctx.fillStyle = '#fff5d9';
  ctx.font = 'bold 230px sans-serif';
  ctx.fillText(String(score), 540, 710);
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(won ? 'POINTS · WINNER' : 'POINTS', 540, 788);
  ctx.font = 'bold 47px sans-serif';
  ctx.fillText(won ? 'Mujhe haraake dikhao!' : 'Agla game mere saath?', 540, 975, 930);
  ctx.fillStyle = '#f0cc85';
  ctx.font = '32px sans-serif';
  ctx.fillText(inviteUrl(roomId), 540, 1130, 910);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

export function ResultShare({ result, roomId }) {
  const [error, setError] = useState('');
  const [card, setCard] = useState(null);
  const { score, won } = result;
  const message = resultMessage(result, roomId);

  useEffect(() => {
    let active = true;
    makeCard(score, won, roomId).then(blob => {
      if (!active) return;
      if (blob) setCard(new File([blob], 'call-break-result.png', { type: blob.type }));
      else setError('Could not create the status card.');
    }).catch(() => {
      if (active) setError('Could not create the status card.');
    });
    return () => { active = false; };
  }, [score, won, roomId]);

  async function shareCard() {
    if (!card) return;
    setError('');
    try {
      if (navigator.canShare?.({ files: [card] })) {
        await navigator.share({ files: [card], text: message });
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
        {result.score} points · {result.won ? 'Mujhe haraake dikhao!' : 'Agla game mere saath?'}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <a href={whatsappUrl(message)} className="hud-chip" target="_blank" rel="noopener noreferrer">
          <Share2 className="h-4 w-4" /> WhatsApp result
        </a>
        <button type="button" onClick={shareCard} disabled={!card} className="hud-chip">
          <Download className="h-4 w-4" /> {!card && !error ? 'Preparing card…' : 'Status card'}
        </button>
      </div>
      {error && <p role="status" className="mt-2 text-xs text-rose-300">{error}</p>}
    </div>
  );
}
