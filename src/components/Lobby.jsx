import React, { useState } from 'react';
import { Bot, Users, Play, ShieldAlert, Sparkles, Copy, Check } from 'lucide-react';
import clsx from 'clsx';
import { cardAudio } from '../utils/audio';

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
  const [vsBots, setVsBots] = useState(true);

  const handleCopyCode = () => {
    if (roomId) {
      cardAudio.playClick();
      navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isHost = gameState?.hostId && gameState?.players[mySeatIndex]?.id === gameState?.hostId;

  // In Room view (Waiting for game to start)
  if (roomId && gameState) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center animate-in fade-in select-none bg-slate-950">
        <div className="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-amber-500/30 rounded-3xl p-8 max-w-lg w-full shadow-2xl backdrop-blur-xl">
          <div className="w-16 h-16 bg-amber-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-500/40 shadow-inner">
            <span className="text-4xl text-amber-400 font-serif">♠</span>
          </div>

          <h2 className="text-2xl font-black text-white">Table Lobby</h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Room Code:</span>
            <span className="text-xl font-mono font-black text-amber-400 tracking-widest bg-slate-800 px-3 py-1 rounded-xl border border-slate-700 shadow-inner">
              {roomId}
            </span>
            <button
              onClick={handleCopyCode}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Copy Room Code"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          {/* 4 Player Slots */}
          <div className="grid grid-cols-2 gap-3 my-6">
            {gameState.players.map((p, idx) => (
              <div
                key={idx}
                className={clsx(
                  'p-3.5 rounded-2xl border flex items-center gap-3 transition-all',
                  p
                    ? 'bg-slate-800/80 border-white/10 shadow-md'
                    : 'bg-slate-950/40 border-dashed border-white/10 opacity-60'
                )}
              >
                <div
                  className={clsx(
                    'w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-bold shadow',
                    p
                      ? (p.isBot ? 'bg-indigo-600 text-white' : 'bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950')
                      : 'bg-slate-800 text-slate-600'
                  )}
                >
                  {p ? (p.isBot ? <Bot className="w-5 h-5" /> : idx + 1) : '?'}
                </div>
                <div className="text-left overflow-hidden">
                  <div className="text-xs font-bold text-white truncate">
                    {p ? p.name : 'Waiting for Player...'}
                  </div>
                  <div className="text-[10px] text-amber-300/80 font-medium">
                    Seat {idx + 1}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {isHost ? (
            <button
              onClick={() => {
                cardAudio.playDealSwoosh();
                onStartGame();
              }}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black rounded-xl text-base shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" /> Shuffle, Deal & Start
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-slate-800/50 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 border border-white/5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
              Waiting for Table Host to start...
            </div>
          )}
        </div>
      </div>
    );
  }

  // Welcome Screen
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center select-none bg-slate-950">
      <div className="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-amber-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl backdrop-blur-xl">
        {/* Title */}
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="text-4xl text-amber-400 font-serif leading-none">♠</span>
          <h1 className="text-3xl font-black tracking-tight text-white">
            CALL BREAK
          </h1>
        </div>
        <p className="text-xs text-amber-300 font-bold uppercase tracking-widest mb-6">
          Classic Lakdi & Turap Card Game
        </p>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Player Name */}
        <div className="text-left mb-5">
          <label className="text-xs font-bold text-slate-300 mb-1.5 block">Your Display Name</label>
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm shadow-inner"
          />
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-800/80 rounded-2xl border border-slate-700 mb-6">
          <button
            onClick={() => {
              cardAudio.playClick();
              setVsBots(true);
            }}
            className={clsx(
              'py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all',
              vsBots
                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            )}
          >
            <Bot className="w-4 h-4" /> Play vs 3 Bots
          </button>
          <button
            onClick={() => {
              cardAudio.playClick();
              setVsBots(false);
            }}
            className={clsx(
              'py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all',
              !vsBots
                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            )}
          >
            <Users className="w-4 h-4" /> Multiplayer
          </button>
        </div>

        {/* Start / Create button */}
        <button
          onClick={() => {
            cardAudio.playDealSwoosh();
            onCreateRoom(playerName, vsBots);
          }}
          className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black rounded-xl text-base shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-transform active:scale-95 mb-4"
        >
          <Sparkles className="w-5 h-5 fill-current" />
          {vsBots ? 'Start Game vs Bots' : 'Create Multiplayer Room'}
        </button>

        {/* Multiplayer Join input */}
        {!vsBots && (
          <div className="pt-4 border-t border-white/10">
            <div className="flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="ROOM CODE"
                maxLength={6}
                className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-center font-mono font-black tracking-widest text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-inner"
              />
              <button
                onClick={() => {
                  if (joinCode) {
                    cardAudio.playClick();
                    onJoinRoom(joinCode, playerName);
                  }
                }}
                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-black rounded-xl text-sm transition-colors shadow"
              >
                Join
              </button>
            </div>
          </div>
        )}

        {/* Rules summary banner */}
        <div className="mt-6 text-left p-3.5 rounded-2xl bg-black/40 border border-white/5 text-[11px] text-slate-300 space-y-1 leading-relaxed">
          <div className="font-black text-amber-400 flex items-center gap-1 text-xs">
            <span>♠</span> Quick Rules:
          </div>
          <div>• 52 cards, 13 per player, 13 rounds (tricks).</div>
          <div>• <strong>Turap:</strong> Spades (♠) cuts any other suit.</div>
          <div>• <strong>Points:</strong> Bid 2, Won 2 = <strong className="text-emerald-400">20 pts</strong>. Bid 2, Won 6 = <strong className="text-emerald-400">24 pts</strong>.</div>
          <div>• <strong>Circle ⭕:</strong> Under-tricking gives <strong className="text-rose-400">⭕ Circle</strong> and minus points!</div>
        </div>
      </div>
    </div>
  );
};
