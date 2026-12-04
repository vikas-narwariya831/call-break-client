import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { cardAudio } from '../utils/audio';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [gameState, setGameState] = useState(null);
  const [mySeatIndex, setMySeatIndex] = useState(-1);
  const [roomId, setRoomId] = useState('');
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('callbreak_player_name') || 'Player');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // Connect to server (localhost:4000 in local dev, Vercel backend in production)
    const socketUrl = import.meta.env.VITE_SERVER_URL || (
      window.location.hostname === 'localhost'
        ? 'http://localhost:4000'
        : 'https://call-break-server.vercel.app'
    );
    const newSocket = io(socketUrl, {
      // WebSocket only: polling requests can hit different server instances ("Session ID unknown")
      transports: ['websocket']
    });

    newSocket.on('connect', () => {
      setConnected(true);
      console.log('Connected to Call Break Server:', newSocket.id);
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
      // The server gives our seat to a bot on disconnect, so the old table is dead
      setGameState(null);
      setRoomId('');
      setMySeatIndex(-1);
      setErrorMsg('Connection lost. Please create or join a room again.');
    });

    newSocket.on('game_state_update', (state) => {
      setGameState(state);
      if (state.mySeatIndex !== undefined && state.mySeatIndex !== -1) {
        setMySeatIndex(state.mySeatIndex);
      }
    });

    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  const createRoom = (name, vsBots = true, totalRounds = 5) => {
    return new Promise((resolve) => {
      if (!socket) return resolve({ success: false, message: 'Not connected' });
      setErrorMsg('');
      setPlayerName(name);
      localStorage.setItem('callbreak_player_name', name);

      socket.emit('create_room', { playerName: name, vsBots, totalRounds }, (res) => {
        if (res.success) {
          setRoomId(res.roomId);
          setMySeatIndex(res.seatIndex);
        } else {
          setErrorMsg(res.message);
        }
        resolve(res);
      });
    });
  };

  const joinRoom = (code, name) => {
    return new Promise((resolve) => {
      if (!socket) return resolve({ success: false, message: 'Not connected' });
      setErrorMsg('');
      setPlayerName(name);
      localStorage.setItem('callbreak_player_name', name);

      socket.emit('join_room', { roomId: code, playerName: name }, (res) => {
        if (res.success) {
          setRoomId(res.roomId);
          setMySeatIndex(res.seatIndex);
        } else {
          setErrorMsg(res.message);
        }
        resolve(res);
      });
    });
  };

  const startGame = () => {
    if (socket) {
      socket.emit('start_game');
    }
  };

  const placeBid = (bidValue) => {
    return new Promise((resolve) => {
      if (!socket) return resolve({ success: false });
      socket.emit('place_bid', { bid: bidValue }, (res) => {
        resolve(res);
      });
    });
  };

  const playCard = (cardId) => {
    return new Promise((resolve) => {
      if (!socket) return resolve({ success: false });
      cardAudio.playCardSnap();
      socket.emit('play_card', { cardId }, (res) => {
        resolve(res);
      });
    });
  };

  const nextRound = () => {
    if (socket) {
      socket.emit('next_round');
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        gameState,
        mySeatIndex,
        roomId,
        playerName,
        setPlayerName,
        errorMsg,
        setErrorMsg,
        createRoom,
        joinRoom,
        startGame,
        placeBid,
        playCard,
        nextRound
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
