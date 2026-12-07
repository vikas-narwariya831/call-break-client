import React, { useState } from 'react';
import { cardAudio } from '../utils/audio';
import { useLanguage } from '../context/LanguageContext';

export const BiddingModal = ({ isOpen, onSubmitBid }) => {
  const { t } = useLanguage();
  const [selectedBid, setSelectedBid] = useState(2);

  if (!isOpen) return null;

  const handleSelect = (num) => {
    cardAudio.playClick();
    setSelectedBid(num);
  };

  const handleConfirm = () => {
    cardAudio.playCardSnap();
    onSubmitBid(selectedBid);
  };

  // No backdrop: the table and your hand stay visible while you decide
  return (
    <div className="fixed inset-x-0 top-[14%] z-40 flex justify-center px-3 pointer-events-none select-none">
      <div className="bid-panel pointer-events-auto w-full max-w-sm p-4 text-center">
        <h2 className="text-lg font-bold text-amber-100" style={{ fontFamily: "'Cinzel', serif" }}>
          {t('Place Your Bid')}
        </h2>

        <div className="grid grid-cols-7 justify-items-center gap-1.5 my-3">
          {Array.from({ length: 13 }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => handleSelect(num)}
              className={`poker-chip ${selectedBid === num ? 'poker-chip--selected' : ''}`}
            >
              {num}
            </button>
          ))}
        </div>

        <p className="mb-3 text-xs text-stone-300">
          {t('Make it')} <strong className="text-emerald-400">+{selectedBid * 10}</strong> ({t('+1 per extra trick')})
          {' · '}
          {t('Miss it')} <strong className="text-rose-400">⭕ -{selectedBid * 10}</strong>
        </p>

        <button onClick={handleConfirm} className="brass-button w-full py-3 text-sm">
          {t('Confirm Bid: {bid}', { bid: selectedBid })}
        </button>
      </div>
    </div>
  );
};
