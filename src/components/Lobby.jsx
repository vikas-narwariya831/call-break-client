import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import clsx from 'clsx';
import { cardAudio } from '../utils/audio';
import { Avatar } from './Avatar';
import { Card } from './Card';
import { DAILY_TARGET, dailyProgress } from '../utils/profile';
import { useLanguage } from '../context/LanguageContext';
import { translateGameError } from '../utils/translations';
import { LanguageSwitch } from './LanguageSwitch';

const SHOWCASE = ['♥', '♣', '♠', '♦'];

const Logo = ({ t }) => (
  <div className="flex flex-col items-center">
    <div className="flex justify-center mb-2">
      {SHOWCASE.map((suit, i) => (
        <div
          key={suit}
          className="-mx-2.5"
          style={{ transform: `translateY(${Math.abs(i - 1.5) * 7}px) rotate(${(i - 1.5) * 12}deg)` }}
        >
          <Card card={{ rank: 'A', suit }} height={86} />
        </div>
      ))}
    </div>
    <h1 className="game-logo uppercase">{t('Call Break')}</h1>
    <p className="text-xs text-amber-200/80">{t('Play Lakdi and Turap online')}</p>
  </div>
);

export const Lobby = ({
  profile,
  setPlayerName,
  setAvatar,
  onCreateRoom,
  onJoinRoom,
  inviteCode,
  connected,
  joining,
  errorMsg
}) => {
  const { language, t } = useLanguage();
  const legalPrefix = language === 'hi' ? '/hi' : '';
  const [joinCode, setJoinCode] = useState(inviteCode);
  const [rounds, setRounds] = useState(5);
  const [difficulty, setDifficulty] = useState('normal');
  const [avatarPicker, setAvatarPicker] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const { exactToday, streak } = dailyProgress(profile, now);
  const busy = !connected || joining;

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  const create = (vsBots) => {
    cardAudio.playDealSwoosh();
    onCreateRoom(vsBots, rounds, vsBots ? difficulty : 'normal');
  };

  return (
    <main className="room-bg flex min-h-[100dvh] flex-col items-center justify-center gap-5 p-4 text-center select-none">
      <div className="flex w-full max-w-md justify-end"><LanguageSwitch /></div>
      <Logo t={t} />

      <div className="w-full max-w-md space-y-3">
        {joining && <p role="status" className="text-sm text-amber-200">{t('Joining table {code}…', { code: inviteCode })}</p>}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{translateGameError(t, errorMsg)}</span>
          </div>
        )}

        <div className="bid-panel flex items-center gap-3 p-3">
          <button type="button" className="portrait shrink-0" aria-label={t('Choose avatar')}
            aria-expanded={avatarPicker} onClick={() => setAvatarPicker(open => !open)}>
            <Avatar name={profile.name} avatar={profile.avatar} className="portrait-face" />
          </button>
          <input
            type="text"
            value={profile.name}
            maxLength={14}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder={t('Your name')}
            aria-label={t('Your name')}
            className="min-w-0 flex-1 rounded-lg bg-black/40 border border-amber-700/40 px-3 py-2 text-white font-semibold outline-none focus:border-amber-300"
          />
          <div className="flex gap-1" title={t('Rounds')}>
            {[3, 5].map((n) => (
              <button
                key={n}
                onClick={() => {
                  cardAudio.playClick();
                  setRounds(n);
                }}
                className={clsx('poker-chip', rounds === n && 'poker-chip--selected')}
                aria-label={t('{count} rounds', { count: n })}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {avatarPicker && (
          <div role="group" className="bid-panel flex flex-wrap justify-center gap-2 p-3" aria-label={t('Avatar choices')}>
            {Array.from({ length: 7 }, (_, index) => (
              <button key={index} type="button" className={clsx('portrait portrait--small', profile.avatar === index && 'portrait--turn')}
                aria-label={t('Avatar {number}', { number: index + 1 })} aria-pressed={profile.avatar === index} onClick={() => { setAvatar(index); setAvatarPicker(false); }}>
                <Avatar name={profile.name} avatar={index} className="portrait-face" />
              </button>
            ))}
          </div>
        )}

        <div className="bid-panel space-y-2 p-3 text-left text-xs text-stone-200">
          <div className="flex flex-wrap justify-between gap-2">
            <span><strong className="text-white">{profile.wins}</strong> {t('wins')}</span>
            <span><strong className="text-white">{profile.exactBids}</strong> {t('exact bids')}</span>
            <span><strong className="text-white">{streak}</strong> {t('day streak')}</span>
          </div>
          <div className="flex justify-between gap-2 border-t border-white/10 pt-2">
            <span>{t('Match {target} bids exactly today', { target: DAILY_TARGET })}</span>
            <strong className="text-amber-300">{Math.min(exactToday, DAILY_TARGET)}/{DAILY_TARGET}</strong>
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 px-2 text-xs font-semibold text-stone-200">
          {t('Solo bot level')}
          <select value={difficulty} onChange={event => setDifficulty(event.target.value)}
            className="rounded-lg border border-amber-700/40 bg-[#14261a] px-3 py-2 text-white">
            <option value="easy">{t('Easy')}</option>
            <option value="normal">{t('Normal')}</option>
            <option value="hard">{t('Hard')}</option>
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <button disabled={busy} onClick={() => create(true)} className="mode-tile mode-tile--green disabled:opacity-60">
            <div className="flex h-14 items-end justify-center">
              <div className="-mr-4 -rotate-12"><Card card={{ rank: 'K', suit: '♥' }} height={52} /></div>
              <div className="rotate-6"><Card card={{ rank: 'A', suit: '♠' }} height={52} /></div>
            </div>
            <strong>{t('Play Solo')}</strong>
            <span>{t('Start instantly')}</span>
          </button>
          <button disabled={busy} onClick={() => create(false)} className="mode-tile mode-tile--blue disabled:opacity-60">
            <div className="flex h-14 items-center justify-center">
              {['Aryan', 'Simran', 'Rohan'].map((name) => (
                <div key={name} className="portrait portrait--small -mx-1">
                  <Avatar name={name} className="portrait-face" />
                </div>
              ))}
            </div>
            <strong>{t('Private Table')}</strong>
            <span>{t('Invite friends')}</span>
          </button>
        </div>

        <form className="bid-panel flex gap-2 p-3" onSubmit={event => {
          event.preventDefault();
          if (!busy && joinCode.trim()) {
            cardAudio.playClick();
            onJoinRoom(joinCode);
          }
        }}>
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder={t('Room code')}
            aria-label={t('Room code')}
            maxLength={6}
            className="min-w-0 flex-1 rounded-lg bg-black/40 border border-amber-700/40 px-3 py-2 text-center font-mono font-bold tracking-widest text-white outline-none focus:border-amber-300"
          />
          <button
            type="submit"
            disabled={busy || !joinCode.trim()}
            className="brass-button px-6 disabled:opacity-60"
          >
            {t('Join')}
          </button>
        </form>
      </div>

      <p className="max-w-md text-[11px] leading-relaxed text-stone-400">
        {t('13 tricks a round · First Gulam (J) picks Turap and who leads first · Make your bid for bid × 10 (+1 per extra trick), miss it for ⭕ and minus points')}
      </p>
      <footer>
        <nav aria-label={t('Site policies')} className="flex justify-center gap-5 text-xs text-stone-300">
          <a className="rounded-sm py-2 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4" href={`${legalPrefix}/privacy/`}>
            {t('Privacy Policy')}
          </a>
          <a className="rounded-sm py-2 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4" href={`${legalPrefix}/terms/`}>
            {t('Terms of Use')}
          </a>
        </nav>
      </footer>
    </main>
  );
};
