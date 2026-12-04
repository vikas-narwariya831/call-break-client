import React, { useState } from 'react';
import { Target, Sparkles, CheckCircle2 } from 'lucide-react';
import { cardAudio } from '../utils/audio';

export const BiddingModal = ({ isOpen, onSubmitBid, myHand = [] }) => {
  const [selectedBid, setSelectedBid] = useState(2);

  if (!isOpen) return null;

  // Count Spades in hand to give user a quick hint
  const spadesCount = myHand.filter(c => c.suit === '♠').length;
  const highCardsCount = myHand.filter(c => ['A', 'K', 'Q'].includes(c.rank)).length;

  const handleSelect = (num) => {
    cardAudio.playClick();
    setSelectedBid(num);
  };

  const handleConfirm = () => {
    cardAudio.playCardSnap();
    onSubmitBid(selectedBid);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200 select-none">
      <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-[0_0_50px_rgba(0,0,0,0.9)] text-center">
        {/* Crown / Target Icon */}
        <div className="w-16 h-16 bg-gradient-to-tr from-amber-500/20 to-yellow-400/20 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-amber-400/50 shadow-inner">
          <Target className="w-9 h-9 text-amber-400" />
        </div>

        <h2 className="text-2xl font-black text-white tracking-wide">
          Place Your Bid (Haath Boli)
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Predict how many tricks (1 to 13) you will win this round.
        </p>

        {/* Hand Power Analysis Card */}
        <div className="grid grid-cols-2 gap-2 my-4 p-3 bg-slate-950/80 rounded-2xl border border-white/10 text-xs shadow-inner">
          <div className="flex flex-col items-center p-1 bg-slate-800/50 rounded-xl">
            <span className="text-amber-400 font-bold flex items-center gap-1">
              <span className="text-base">♠</span> Turap Cards
            </span>
            <span className="text-xl font-black text-white mt-0.5">{spadesCount}</span>
          </div>
          <div className="flex flex-col items-center p-1 bg-slate-800/50 rounded-xl">
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> High Cards (A/K/Q)
            </span>
            <span className="text-xl font-black text-white mt-0.5">{highCardsCount}</span>
          </div>
        </div>

        {/* 1 to 10 Quick Bid Selector */}
        <div className="grid grid-cols-5 gap-2 my-5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
            <button
              key={num}
              onClick={() => handleSelect(num)}
              className={`py-3 rounded-2xl font-black text-lg transition-all duration-150 ${
                selectedBid === num
                  ? 'bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 scale-108 shadow-[0_0_20px_rgba(245,158,11,0.6)] ring-2 ring-yellow-200'
                  : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700/90 border border-white/5'
              }`}
            >
              {num}
            </button>
          ))}
        </div>

        {/* Scoring Rule Explainer */}
        <div className="text-[11px] text-slate-300 mb-6 bg-slate-950/90 p-3 rounded-xl border border-white/10 text-left leading-relaxed">
          <div className="font-bold text-amber-300 mb-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
            Outcome if you bid {selectedBid}:
          </div>
          <div>• Win {selectedBid} tricks: <strong className="text-emerald-400">+{selectedBid * 10} pts</strong> (+1 pt per overtrick).</div>
          <div>• Win less than {selectedBid}: <strong className="text-rose-400">⭕ Circle</strong> and <strong className="text-rose-400">-{selectedBid * 10} pts</strong> penalty!</div>
        </div>

        {/* Confirm Bid Button */}
        <button
          onClick={handleConfirm}
          className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black rounded-xl text-base shadow-[0_0_25px_rgba(16,185,129,0.4)] transition-transform active:scale-95"
        >
          Confirm Bid: {selectedBid} Tricks
        </button>
      </div>
    </div>
  );
};
