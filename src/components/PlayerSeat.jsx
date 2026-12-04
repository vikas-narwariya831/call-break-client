import React from 'react';
import clsx from 'clsx';
import { Bot, User } from 'lucide-react';
import { CardBack } from './CardBack';

export const PlayerSeat = ({
  player,
  seatIndex,
  isTurn = false,
  isDealer = false,
  bid = 0,
  bidPlaced = false,
  won = 0,
  totalScore = 0,
  circles = 0,
  position = 'bottom',
  cardCount = 0
}) => {
  if (!player) {
    return (
      <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-dashed border-white/10 bg-black/20 text-white/20 text-xs min-w-[100px]">
        <User className="w-5 h-5 mb-1 opacity-20" />
        <span>Waiting...</span>
      </div>
    );
  }

  const isMe = position === 'bottom';
  const targetReached = won >= bid && bidPlaced;

  return (
    <div
      className="relative flex flex-col items-center select-none"
      style={{ minWidth: isMe ? '130px' : '110px' }}
    >
      {/* Turn spotlight ring — only visual cue for active turn */}
      {isTurn && (
        <div
          className="absolute -inset-2 rounded-2xl pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at 50% 110%, rgba(212,168,55,0.25) 0%, transparent 70%)',
            boxShadow: '0 0 0 1.5px rgba(212,168,55,0.5), 0 0 20px rgba(212,168,55,0.15)',
            borderRadius: '14px',
          }}
        />
      )}

      {/* Name plate — brass/leather style */}
      <div
        style={{
          background: isTurn
            ? 'linear-gradient(135deg, #3d2e08 0%, #1a1208 100%)'
            : 'linear-gradient(135deg, #1a1a1f 0%, #0d0d10 100%)',
          border: isTurn
            ? '1px solid rgba(212,168,55,0.6)'
            : '1px solid rgba(255,255,255,0.08)',
          borderRadius: '10px',
          padding: '7px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'all 0.3s ease',
          boxShadow: isTurn
            ? '0 2px 12px rgba(212,168,55,0.2), inset 0 1px 0 rgba(212,168,55,0.1)'
            : '0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)',
          position: 'relative',
        }}
      >
        {/* Dealer badge */}
        {isDealer && (
          <div
            style={{
              position: 'absolute',
              top: '-8px',
              right: '-6px',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #d4a855, #f5d070)',
              color: '#1a0a00',
              fontSize: '9px',
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
              border: '1px solid #f5d070',
            }}
          >D</div>
        )}

        {/* Avatar */}
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: isTurn
              ? 'linear-gradient(135deg, #d4a855, #f5c842)'
              : 'linear-gradient(135deg, #2d2d35, #1a1a22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            border: isTurn ? '1px solid #f5d070' : '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {player.isBot
            ? <Bot style={{ width: '16px', height: '16px', color: isTurn ? '#1a0a00' : '#94a3b8' }} />
            : <User style={{ width: '16px', height: '16px', color: isTurn ? '#1a0a00' : '#94a3b8' }} />
          }
        </div>

        {/* Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{
              fontSize: '12px',
              fontWeight: 700,
              color: isTurn ? '#f5d890' : '#e2e8f0',
              maxWidth: '90px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {player.name}
            </span>
            {player.isBot && (
              <span style={{
                fontSize: '8px',
                fontWeight: 700,
                color: '#818cf8',
                background: 'rgba(99,102,241,0.15)',
                border: '1px solid rgba(99,102,241,0.25)',
                borderRadius: '3px',
                padding: '0px 3px',
              }}>AI</span>
            )}
          </div>

          {/* Score row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '10px' }}>
            <span style={{ color: '#94a3b8' }}>
              Bid: <strong style={{ color: bidPlaced ? '#d4a855' : '#475569' }}>
                {bidPlaced ? bid : '—'}
              </strong>
            </span>
            <span style={{ color: 'rgba(255,255,255,0.15)' }}>|</span>
            <span style={{ color: '#94a3b8' }}>
              Won: <strong style={{ color: targetReached ? '#4ade80' : '#e2e8f0' }}>{won}</strong>
            </span>
            {circles > 0 && (
              <span style={{ color: '#f87171', fontWeight: 800, fontSize: '10px' }}>⭕{circles}</span>
            )}
          </div>

          {/* Total score */}
          <span style={{ fontSize: '9px', color: '#64748b' }}>
            Score: <strong style={{ color: '#d4a855' }}>{totalScore}</strong>
          </span>
        </div>
      </div>

      {/* Opponent card backs — compact row */}
      {!isMe && cardCount > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', marginTop: '5px', gap: '-10px' }}>
          <div style={{ display: 'flex', marginLeft: '0' }}>
            {Array.from({ length: Math.min(cardCount, 5) }).map((_, i) => (
              <div key={i} style={{ marginLeft: i === 0 ? 0 : '-10px', zIndex: i }}>
                <CardBack height="34px" color="red" />
              </div>
            ))}
          </div>
          {cardCount > 5 && (
            <span style={{
              marginLeft: '4px',
              fontSize: '9px',
              fontWeight: 800,
              color: '#d4a855',
              background: 'rgba(0,0,0,0.6)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '4px',
              padding: '1px 5px',
            }}>+{cardCount - 5}</span>
          )}
        </div>
      )}
    </div>
  );
};
