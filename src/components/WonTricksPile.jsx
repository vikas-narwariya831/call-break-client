import React from 'react';
import clsx from 'clsx';
import { CardBack } from './CardBack';

export const WonTricksPile = ({
  tricksWon = 0,
  bid = 0,
  playerName = 'You',
  isUser = true,
  className = ''
}) => {
  const targetReached = tricksWon >= bid && bid > 0;
  const stackCount = Math.min(tricksWon, 7);

  return (
    <div
      className={clsx('flex flex-col items-center select-none', className)}
      style={{ minWidth: isUser ? '70px' : '50px' }}
    >
      {/* Stack of collected trick cards */}
      {tricksWon > 0 ? (
        <div
          className="relative"
          style={{
            width: isUser ? '56px' : '38px',
            height: isUser ? '80px' : '56px',
          }}
        >
          {Array.from({ length: stackCount }).map((_, i) => {
            const rot = (i % 3 === 0 ? 1 : i % 3 === 1 ? -1.5 : 0.5) * (i * 1.2);
            const dy = -i * (isUser ? 3 : 2);
            const dx = (i % 2 === 0 ? 1 : -1);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: '50%',
                  transform: `translate(calc(-50% + ${dx}px), ${dy}px) rotate(${rot}deg)`,
                  zIndex: i + 1,
                  transition: 'transform 0.3s ease',
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
                }}
              >
                <CardBack
                  height={isUser ? '70px' : '48px'}
                  color="red"
                />
              </div>
            );
          })}

          {/* Trick count badge */}
          <div
            style={{
              position: 'absolute',
              top: '-10px',
              right: '-12px',
              zIndex: 20,
              background: 'linear-gradient(135deg, #1a1208, #2d1f08)',
              border: '1px solid rgba(212,168,55,0.6)',
              borderRadius: '12px',
              padding: '1px 7px',
              fontSize: isUser ? '11px' : '9px',
              fontWeight: 800,
              color: '#d4a855',
              boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
              whiteSpace: 'nowrap',
            }}
          >
            {tricksWon}✓
          </div>
        </div>
      ) : (
        /* Empty state — no collected tricks yet */
        <div
          style={{
            width: isUser ? '56px' : '38px',
            height: isUser ? '80px' : '56px',
            border: '1.5px dashed rgba(255,255,255,0.1)',
            borderRadius: '5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '8px', color: 'rgba(148,163,184,0.3)', textAlign: 'center', lineHeight: 1.2 }}>
            {isUser ? 'No\nTricks' : '0'}
          </span>
        </div>
      )}

      {/* Target label for user */}
      {isUser && bid > 0 && (
        <div
          style={{
            marginTop: '8px',
            fontSize: '9px',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: '20px',
            background: targetReached ? 'rgba(74,222,128,0.15)' : 'rgba(0,0,0,0.4)',
            border: targetReached ? '1px solid rgba(74,222,128,0.4)' : '1px solid rgba(255,255,255,0.1)',
            color: targetReached ? '#4ade80' : '#94a3b8',
            whiteSpace: 'nowrap',
          }}
        >
          {targetReached ? `✓ ${tricksWon}/${bid}` : `${tricksWon}/${bid}`}
        </div>
      )}
    </div>
  );
};
