import React from 'react';
import clsx from 'clsx';
import { CardBack } from './CardBack';
import { Avatar } from './Avatar';
import { useLanguage } from '../context/LanguageContext';

export const PlayerSeat = ({
  player,
  isTurn = false,
  isDealer = false,
  isMe = false,
  bid = 0,
  bidPlaced = false,
  bubble = '',
  bubbleSide = 'bottom',
  fanBeside = false,
  won = 0,
  totalScore = 0,
  circles = 0
}) => {
  const { t } = useLanguage();
  if (!player) return <div className="seat-name">{t('Waiting…')}</div>;

  const targetReached = bidPlaced && won >= bid;
  const cardCount = player.cardCount || 0;
  const name = isMe ? t('You') : player.name.replace(' (Bot)', '');

  return (
    <div className={clsx('relative flex items-center select-none', isMe ? 'flex-row gap-2' : 'flex-col')}>
      <div className="relative flex flex-col items-center">
        <div className={clsx('portrait', isTurn && 'portrait--turn')}>
          <Avatar name={player.name} avatar={player.avatar} className="portrait-face" />
        </div>
        {isDealer && <span className="dealer-chip" title={t('Dealer')}>D</span>}
        {circles > 0 && <span className="circle-chip">⭕{circles}</span>}
        <div className="seat-name">
          <span className="truncate max-w-[76px] sm:max-w-[110px]">{name}</span>
          {player.isAway && <span title={t('Seat reserved while bot plays')} className="text-amber-300">{t('Away')}</span>}
          {player.isBot && <span className="text-stone-400">{t('Bot')}</span>}
          <span className="text-amber-300">{totalScore}</span>
        </div>
        {bubble && <div className={`speech speech--${bubbleSide}`}>{bubble}</div>}
      </div>

      <div className={clsx('seat-tally', targetReached && 'seat-tally--done', !isMe && 'mt-1')} title={t('Tricks won / bid')}>
        {bidPlaced ? `${won} / ${bid}` : '– / –'}
      </div>

      {/* Opponent's hidden cards, fanned */}
      {!isMe && cardCount > 0 && (
        <div className={clsx('hidden sm:flex justify-center pl-3', fanBeside ? 'absolute right-full top-4 mr-2' : 'mt-1')}>
          {Array.from({ length: Math.min(cardCount, 7) }).map((_, i, all) => {
            const offset = i - (all.length - 1) / 2;
            return (
              <div
                key={i}
                className="-ml-3 drop-shadow-md"
                style={{ transform: `translateY(${Math.abs(offset) * 1.5}px) rotate(${offset * 7}deg)` }}
              >
                <CardBack height="34px" color="red" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
