import React from 'react';
import { Trophy, ArrowRight, RotateCcw, X } from 'lucide-react';
import clsx from 'clsx';
import { cardAudio } from '../utils/audio';

export const Scoreboard = ({
  roundHistory = [],
  players = [],
  totalScores = [0, 0, 0, 0],
  totalCircles = [0, 0, 0, 0],
  isRoundEnd = false,
  isGameOver = false,
  isHost = false,
  onNextRound,
  onClose
}) => {
  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-lg flex items-center justify-center p-4 z-50 animate-in fade-in duration-200 select-none">
      <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-amber-500/30 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-md">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {isGameOver ? 'Game Over - Final Results 🏆' : isRoundEnd ? 'Round Completed!' : 'Scorecard'}
              </h2>
              <p className="text-xs text-amber-300 font-medium">
                Official Call Break Points & ⭕ Circle Sheet
              </p>
            </div>
          </div>
          {onClose && !isRoundEnd && !isGameOver && (
            <button
              onClick={() => {
                cardAudio.playClick();
                onClose();
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Players Summary Leaderboard Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
          {players.map((p, i) => {
            const isLeader = totalScores[i] === Math.max(...totalScores) && totalScores[i] > 0;
            return (
              <div
                key={i}
                className={clsx(
                  'p-3.5 rounded-2xl border text-center transition-all relative overflow-hidden',
                  isLeader
                    ? 'bg-amber-500/15 border-amber-400 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400'
                    : 'bg-slate-800/40 border-white/5'
                )}
              >
                {isLeader && (
                  <span className="text-[9px] uppercase tracking-wider font-black text-amber-400 block mb-1">
                    ★ LEADER
                  </span>
                )}
                <div className="text-xs font-bold text-slate-200 truncate">
                  {p?.name || `Seat ${i + 1}`}
                </div>
                <div className="text-2xl sm:text-3xl font-black text-white my-1 tracking-tight">
                  {totalScores[i]}
                </div>
                <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400 font-medium">
                  {totalCircles[i] > 0 ? (
                    <span className="flex items-center text-rose-400 font-black">
                      <span className="text-sm mr-0.5">⭕</span> {totalCircles[i]} Circles
                    </span>
                  ) : (
                    <span className="text-emerald-400">0 Circles</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Round by Round Details Sheet */}
        <div className="flex-1 overflow-x-auto border border-white/10 rounded-2xl bg-slate-950/70 p-3 shadow-inner">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-bold">
                <th className="py-2.5 px-3">Round</th>
                {players.map((p, i) => (
                  <th key={i} className="py-2.5 px-3 text-center">
                    {p?.name || `P${i + 1}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {roundHistory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 text-xs">
                    No rounds completed yet. Play round 1 to record scores.
                  </td>
                </tr>
              ) : (
                roundHistory.map((round) => (
                  <tr key={round.roundNumber || round.roundIndex} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-3 font-black text-amber-400 text-sm">
                      R{round.roundNumber || round.roundIndex}
                    </td>
                    {round.scores.map((s, idx) => (
                      <td key={idx} className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-slate-400 text-[11px]">
                            ({s.bid}/{s.won})
                          </span>
                          {s.circle ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-black bg-rose-500/20 text-rose-400 border border-rose-500/40 stamp-circle">
                              ⭕ {s.points}
                            </span>
                          ) : (
                            <span className="text-xs font-extrabold text-emerald-400">
                              +{s.points}
                            </span>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Action Button for Round End or Game Over */}
        {(isRoundEnd || isGameOver) && isHost && (
          <div className="mt-5">
            <button
              onClick={() => {
                cardAudio.playDealSwoosh();
                onNextRound();
              }}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black rounded-xl text-base flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 transition-transform active:scale-95"
            >
              {isGameOver ? (
                <>
                  <RotateCcw className="w-5 h-5" /> Start New Match
                </>
              ) : (
                <>
                  Deal Cards for Next Round <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
