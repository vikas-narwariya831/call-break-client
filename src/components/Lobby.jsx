import React, { useState } from 'react';
import { ShieldAlert, Copy, Check, Play } from 'lucide-react';
import clsx from 'clsx';
import { cardAudio } from '../utils/audio';
import { Avatar } from './Avatar';
import { Card } from './Card';

const SHOWCASE = ['♥', '♣', '♠', '♦'];

const Logo = () => (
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
    <h1 className="game-logo">CALL BREAK</h1>
    <p className="text-[11px] tracking-[0.4em] uppercase text-amber-200/70">Lakdi · Turap</p>
  </div>
);

export const Lobby = ({
  playerName,
  setPlayerName,
  onCreateRoom,
  onJoinRoom,
  onStartGame,
  gameState,
  mySeatIndex,
  roomId,
  errorMsg
}) => {
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [rounds, setRounds] = useState(5);

  const handleCopyCode = () => {
    cardAudio.playClick();
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const create = (vsBots) => {
    cardAudio.playDealSwoosh();
    onCreateRoom(playerName, vsBots, rounds);
  };

  const isHost = gameState?.hostId && gameState?.players[mySeatIndex]?.id === gameState?.hostId;

  // Waiting room
  if (roomId && gameState) {
    return (
      <div className="room-bg flex min-h-[100dvh] items-center justify-center p-4 text-center select-none">
        <div className="bid-panel w-full max-w-md p-6">
          <p className="text-[11px] uppercase tracking-[0.3em] text-amber-200/70">Room Code</p>
          <button onClick={handleCopyCode} className="mx-auto mt-1 flex items-center gap-3 cursor-pointer">
            <span className="game-logo !text-4xl font-mono tracking-widest">{roomId}</span>
            {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5 text-amber-200" />}
          </button>

          <div className="grid grid-cols-4 gap-2 my-6">
            {gameState.players.map((p, idx) => (
              <div key={idx} className="flex flex-col items-center min-w-0">
                <div className="portrait">
                  {p ? <Avatar name={p.name} className="portrait-face" /> : <div className="portrait-face portrait-empty">?</div>}
                </div>
                <span className="mt-1 w-full truncate text-xs text-stone-200">
                  {p ? p.name.replace(' (Bot)', '') : 'Waiting'}
                </span>
              </div>
            ))}
          </div>

          {isHost ? (
            <button
              onClick={() => {
                cardAudio.playDealSwoosh();
                onStartGame();
              }}
              className="brass-button w-full py-3.5 flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" /> Deal Cards
            </button>
          ) : (
            <p className="text-sm text-stone-300 animate-pulse">Waiting for the host to start...</p>
          )}
        </div>
      </div>
    );
  }

  // Main menu
  return (
    <div className="room-bg flex min-h-[100dvh] flex-col items-center justify-center gap-5 p-4 text-center select-none">
      <Logo />

      <div className="w-full max-w-md space-y-3">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="bid-panel flex items-center gap-3 p-3">
          <div className="portrait shrink-0">
            <Avatar name={playerName} className="portrait-face" />
          </div>
          <input
            type="text"
            value={playerName}
            maxLength={14}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Your name"
            aria-label="Your name"
            className="min-w-0 flex-1 rounded-lg bg-black/40 border border-amber-700/40 px-3 py-2 text-white font-semibold outline-none focus:border-amber-300"
          />
          <div className="flex gap-1" title="Rounds">
            {[3, 5].map((n) => (
              <button
                key={n}
                onClick={() => {
                  cardAudio.playClick();
                  setRounds(n);
                }}
                className={clsx('poker-chip', rounds === n && 'poker-chip--selected')}
                aria-label={`${n} rounds`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => create(true)} className="mode-tile mode-tile--green">
            <div className="flex h-14 items-end justify-center">
              <div className="-mr-4 -rotate-12"><Card card={{ rank: 'K', suit: '♥' }} height={52} /></div>
              <div className="rotate-6"><Card card={{ rank: 'A', suit: '♠' }} height={52} /></div>
            </div>
            <strong>Play Solo</strong>
            <span>Start instantly</span>
          </button>
          <button onClick={() => create(false)} className="mode-tile mode-tile--blue">
            <div className="flex h-14 items-center justify-center">
              {['Aryan', 'Simran', 'Rohan'].map((name) => (
                <div key={name} className="portrait portrait--small -mx-1">
                  <Avatar name={name} className="portrait-face" />
                </div>
              ))}
            </div>
            <strong>Private Table</strong>
            <span>Invite friends</span>
          </button>
        </div>

        <div className="bid-panel flex gap-2 p-3">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="ROOM CODE"
            aria-label="Room code"
            maxLength={6}
            className="min-w-0 flex-1 rounded-lg bg-black/40 border border-amber-700/40 px-3 py-2 text-center font-mono font-bold tracking-widest text-white outline-none focus:border-amber-300"
          />
          <button
            onClick={() => {
              if (joinCode) {
                cardAudio.playClick();
                onJoinRoom(joinCode, playerName);
              }
            }}
            className="brass-button px-6"
          >
            Join
          </button>
        </div>
      </div>

      <p className="max-w-md text-[11px] leading-relaxed text-stone-400">
        13 tricks a round · Spades is Turap · Make your bid for bid × 10 (+1 per extra trick), miss it for ⭕ and minus points
      </p>
    </div>
  );
};
