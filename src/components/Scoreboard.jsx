import React from 'react';
import { Trophy, ArrowRight, RotateCcw, X } from 'lucide-react';
import clsx from 'clsx';
import { cardAudio } from '../utils/audio';
import { Avatar } from './Avatar';
import { ResultShare } from './ResultShare';
import { ShareMenu } from './ShareMenu';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitch } from './LanguageSwitch';

export const Scoreboard = ({
  roundHistory = [],
  players = [],
  totalScores = [0, 0, 0, 0],
  totalCircles = [0, 0, 0, 0],
  groupStandings = [],
  roomId,
  myResult,
  isRoundEnd = false,
  isGameOver = false,
  isHost = false,
  connected,
  onNextRound,
  onClose,
  onLeave
}) => {
  const { t } = useLanguage();
  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-lg flex items-center justify-center p-4 z-50 animate-in fade-in duration-200 select-none">
      <div className="bid-panel p-4 sm:p-6 max-w-2xl w-full flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-md">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {t(isGameOver ? 'Final Results' : isRoundEnd ? 'Round Complete' : 'Scorecard')}
              </h2>
              <p className="text-xs text-amber-300 font-medium">
                {t('(bid / won) and points for every round')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitch />
            {onClose && !isRoundEnd && !isGameOver && (
              <button
                aria-label={t('Close scorecard')}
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
        </div>

        {/* Standings, best first */}
        <ol className="my-4 space-y-2 shrink-0">
          {players
            .map((p, i) => ({ p, i }))
            .sort((a, b) => totalScores[b.i] - totalScores[a.i])
            .map(({ p, i }) => {
              const isLeader = roundHistory.length > 0 && totalScores[i] === Math.max(...totalScores);
              const rank = 1 + totalScores.filter(score => score > totalScores[i]).length;
              return (
                <li key={i} className={clsx('rank-row', isLeader && 'rank-row--first')}>
                  <span className="w-6 text-center font-black text-amber-300">{isLeader ? '👑' : rank}</span>
                  <div className="portrait portrait--small">
                    <Avatar name={p?.name} avatar={p?.avatar} className="portrait-face" />
                  </div>
                  <span className="min-w-0 flex-1 truncate text-sm font-bold text-stone-100">
                    {p?.name || t('Seat {number}', { number: i + 1 })}
                  </span>
                  {totalCircles[i] > 0 && <span className="text-xs font-bold text-rose-400">⭕ {totalCircles[i]}</span>}
                  <span className="w-14 text-right text-xl font-black text-white">{totalScores[i]}</span>
                </li>
              );
            })}
        </ol>

        <section className="mb-4 rounded-2xl border border-white/10 bg-slate-950/70 p-3">
          <h3 className="text-sm font-bold text-amber-200">{t('Group scoreboard')}</h3>
          {groupStandings.length ? (
            <ul className="mt-2 divide-y divide-white/10 text-sm text-white">
              {groupStandings.map(player => (
                <li key={player.id} className="flex items-center justify-between gap-3 py-1.5">
                  <span className="truncate">{player.name}</span>
                  <span className="shrink-0 text-xs text-stone-300">
                    <strong className="text-amber-300">{player.wins}</strong> {t('wins')} / {player.matches} {t('matches')}
                  </span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-1 text-xs text-stone-400">{t('Finish a match with friends to start the tally.')}</p>}
        </section>

        {/* Round by Round Details Sheet */}
        <div className="shrink-0 overflow-x-auto border border-white/10 rounded-2xl bg-slate-950/70 p-3 shadow-inner">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-bold">
                <th className="py-2.5 px-3">{t('Round')}</th>
                {players.map((p, i) => (
                  <th key={i} className="py-2.5 px-3 text-center">
                    {p?.name || t('Seat {number}', { number: i + 1 })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {roundHistory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 text-xs">
                    {t('No rounds completed yet. Play round 1 to record scores.')}
                  </td>
                </tr>
              ) : (
                roundHistory.map((round) => (
                  <tr key={round.roundNumber || round.roundIndex} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-3 font-black text-amber-400 text-sm">
                      R{round.roundNumber || round.roundIndex}
                    </td>
                    {round.scores.map((s, idx) => (
                      <td key={idx} className="py-3 px-3 text-center" title={s.playerName}>
                        {s.playerName !== players[idx]?.name && (
                          <div className="mb-1 text-stone-400">{s.playerName}</div>
                        )}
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

        {isRoundEnd && !isHost && (
          <p className="mt-5 text-center text-xs font-semibold text-slate-400">
            {t('Waiting for the host to deal the next round…')}
          </p>
        )}

        {(isGameOver || (isRoundEnd && isHost)) && (
          <div className="mt-5">
            <button
              onClick={() => {
                cardAudio.playDealSwoosh();
                onNextRound();
              }}
              type="button"
              disabled={!connected}
              className="brass-button w-full py-3.5 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isGameOver ? (
                <>
                  <RotateCcw className="w-5 h-5" /> {t('Play again')}
                </>
              ) : (
                <>
                  {t('Deal Cards for Next Round')} <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        )}
        {isGameOver && myResult?.eligible && <ResultShare result={myResult} roomId={roomId} />}
        {(isRoundEnd || isGameOver) && (
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <ShareMenu roomId={roomId} label="Share table" />
            <button type="button" className="hud-chip" onClick={onLeave}>{t('Leave table')}</button>
          </div>
        )}
      </div>
    </div>
  );
};
