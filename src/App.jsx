import React, { useState, useEffect } from 'react';
import { SocketProvider, useSocket } from './context/SocketContext';
import { Lobby } from './components/Lobby';
import { Table } from './components/Table';
import { BiddingModal } from './components/BiddingModal';
import { Scoreboard } from './components/Scoreboard';
import { RoundStartCinematic } from './components/RoundStartCinematic';
import confetti from 'canvas-confetti';
import { cardAudio } from './utils/audio';

function GameRoot() {
  const {
    gameState,
    mySeatIndex,
    roomId,
    playerName,
    setPlayerName,
    errorMsg,
    createRoom,
    joinRoom,
    startGame,
    placeBid,
    playCard,
    nextRound
  } = useSocket();

  const [showScoreboard, setShowScoreboard] = useState(false);
  const [introDoneForRound, setIntroDoneForRound] = useState(0);

  // Trigger celebration confetti on game over if user won
  useEffect(() => {
    if (gameState?.phase === 'GAME_OVER') {
      const highestScore = Math.max(...gameState.totalScores);
      if (gameState.totalScores[mySeatIndex] === highestScore) {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
      }
    }
  }, [gameState?.phase, gameState?.totalScores, mySeatIndex]);

  // Play audio when trick is won or round ends
  useEffect(() => {
    if (gameState?.phase === 'TRICK_WON') {
      cardAudio.playTrickWon();
    } else if (gameState?.phase === 'ROUND_END') {
      const myScore = gameState.roundHistory?.[gameState.roundHistory.length - 1]?.scores?.[mySeatIndex];
      if (myScore?.circle) {
        cardAudio.playCirclePenalty();
      } else {
        cardAudio.playTrickWon();
      }
    }
  }, [gameState?.phase, gameState?.lastTrickWinner, mySeatIndex]);

  const isInGame = gameState && gameState.phase !== 'LOBBY';

  // Check if cinematic intro should be shown for the current round
  const shouldShowIntro = isInGame &&
    gameState?.currentRound > 0 &&
    gameState?.currentTrickIndex === 0 &&
    introDoneForRound !== gameState?.currentRound;

  // Bidding modal opens right after intro completes
  const isMyBiddingTurn = !shouldShowIntro &&
    gameState?.phase === 'BIDDING' &&
    gameState.currentTurnIndex === mySeatIndex;

  const isHost = gameState?.hostId && gameState.players[mySeatIndex]?.id === gameState.hostId;
  const isRoundEnd = gameState?.phase === 'ROUND_END';
  const isGameOver = gameState?.phase === 'GAME_OVER';

  return (
    <div className="w-full min-h-screen bg-[#040d07] select-none">
      {!isInGame ? (
        <Lobby
          playerName={playerName}
          setPlayerName={setPlayerName}
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
          onStartGame={startGame}
          gameState={gameState}
          mySeatIndex={mySeatIndex}
          roomId={roomId}
          errorMsg={errorMsg}
        />
      ) : (
        <Table
          gameState={gameState}
          mySeatIndex={mySeatIndex}
          onPlayCard={playCard}
          onOpenScoreboard={() => setShowScoreboard(true)}
        />
      )}

      {/* Cinematic Turap Cut & Card Distribution Animation */}
      {shouldShowIntro && (
        <RoundStartCinematic
          roundNumber={gameState.currentRound}
          onComplete={() => setIntroDoneForRound(gameState.currentRound)}
        />
      )}

      {/* Bidding Modal */}
      <BiddingModal
        isOpen={isMyBiddingTurn}
        onSubmitBid={placeBid}
        myHand={gameState?.myHand || []}
      />

      {/* Scoreboard Modal */}
      {(showScoreboard || isRoundEnd || isGameOver) && (
        <Scoreboard
          roundHistory={gameState?.roundHistory || []}
          players={gameState?.players || []}
          totalScores={gameState?.totalScores || [0, 0, 0, 0]}
          totalCircles={gameState?.totalCircles || [0, 0, 0, 0]}
          isRoundEnd={isRoundEnd}
          isGameOver={isGameOver}
          isHost={isHost}
          onNextRound={() => {
            setShowScoreboard(false);
            nextRound();
          }}
          onClose={() => setShowScoreboard(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <SocketProvider>
      <GameRoot />
    </SocketProvider>
  );
}
