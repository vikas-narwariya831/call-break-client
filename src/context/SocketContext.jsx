import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { cardAudio } from '../utils/audio';
import { readProfile, recordResults, saveProfile } from '../utils/profile';
import { watchSocketLifecycle } from '../utils/socketLifecycle';

const SocketContext = createContext(null);
const ACTIVE_ROOM = 'callbreak_active_room';

function invitedRoom() {
  return new URLSearchParams(window.location.search).get('room')?.trim().toUpperCase() || '';
}

function setRoomUrl(roomId) {
  const url = new URL(window.location.href);
  if (roomId) url.searchParams.set('room', roomId);
  else url.searchParams.delete('room');
  window.history.replaceState(null, '', url);
}

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(null);
  const desiredRoom = useRef(invitedRoom());
  const busy = useRef(false);
  const attachAttempt = useRef(0);
  const [connected, setConnected] = useState(false);
  const [joining, setJoining] = useState(Boolean(desiredRoom.current));
  const [gameState, setGameState] = useState(null);
  const [reaction, setReaction] = useState(null);
  const [profile, setProfile] = useState(readProfile);
  const profileRef = useRef(profile);
  const [errorMsg, setErrorMsg] = useState('');

  function updateProfile(update) {
    const saved = readProfile();
    const base = saved.token === profileRef.current.token ? saved : profileRef.current;
    const next = update(base);
    if (next !== saved) saveProfile(next);
    profileRef.current = next;
    setProfile(next);
  }

  function acceptState(state) {
    updateProfile(previous => recordResults(previous, state.profileResults || []));
    setGameState(state);
  }

  function cancelAttach() {
    attachAttempt.current++;
    busy.current = false;
  }

  async function attach(event, data, retry) {
    const socket = socketRef.current;
    if (!socket?.connected || busy.current) return;
    const attempt = ++attachAttempt.current;
    busy.current = true;
    setJoining(true);
    setErrorMsg('');

    try {
      const { name, avatar, token } = profileRef.current;
      const response = await socket.timeout(7000).emitWithAck(event, {
        ...data, playerName: name, avatar, profileToken: token
      });
      if (attachAttempt.current !== attempt) return;
      if (!response.success) {
        if (retry) {
          desiredRoom.current = '';
          sessionStorage.removeItem(ACTIVE_ROOM);
          setGameState(null);
        }
        setErrorMsg(response.message);
        return;
      }

      desiredRoom.current = response.roomId;
      sessionStorage.setItem(ACTIVE_ROOM, response.roomId);
      setRoomUrl(response.roomId);
      acceptState(response.state);
    } catch {
      if (attachAttempt.current !== attempt) return;
      if (retry) {
        socket.disconnect();
        setErrorMsg('The table did not respond. Reconnecting…');
        retry();
      } else {
        setErrorMsg('The table did not respond. Try joining again.');
      }
    } finally {
      if (attachAttempt.current === attempt) {
        busy.current = false;
        setJoining(false);
        if (document.hidden) socket.disconnect();
        else setConnected(socket.connected);
      }
    }
  }

  useEffect(() => {
    saveProfile(profileRef.current);
    const socketUrl = import.meta.env.VITE_SERVER_URL || (
      ['localhost', '127.0.0.1'].includes(window.location.hostname)
        ? 'http://localhost:4000'
        : 'https://call-break-server.vercel.app'
    );
    const socket = io(socketUrl, { autoConnect: false, transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      const code = desiredRoom.current;
      if (code) {
        attach('join_room', { roomId: code, resume: sessionStorage.getItem(ACTIVE_ROOM) === code }, () => lifecycle.retry());
      } else {
        setConnected(true);
        setErrorMsg('');
      }
    });

    socket.on('connect_error', () => {
      setErrorMsg('Could not connect to the game server. Retrying…');
    });

    socket.on('disconnect', () => {
      cancelAttach();
      setConnected(false);
      setJoining(Boolean(desiredRoom.current));
      setReaction(null);
    });

    socket.on('game_state_update', state => {
      if (state.roomId === desiredRoom.current) acceptState(state);
    });

    socket.on('table_reaction', event => {
      if (event.roomId === desiredRoom.current) setReaction(event);
    });

    const lifecycle = watchSocketLifecycle(socket, () => !busy.current || Boolean(desiredRoom.current));

    return () => {
      lifecycle.stop();
      cancelAttach();
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
    // Socket listeners follow the current room and profile through refs.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function action(event, data = {}) {
    const socket = socketRef.current;
    if (!connected || !socket?.connected || !desiredRoom.current) return { success: false };
    try {
      const response = await socket.timeout(7000).emitWithAck(event, data);
      setErrorMsg(response.success ? '' : response.message);
      return response;
    } catch {
      setErrorMsg('The table did not respond. Try again.');
      return { success: false };
    }
  }

  function leaveRoom() {
    cancelAttach();
    if (socketRef.current?.connected) socketRef.current.emit('leave_room');
    desiredRoom.current = '';
    sessionStorage.removeItem(ACTIVE_ROOM);
    setRoomUrl('');
    setGameState(null);
    setReaction(null);
    setErrorMsg('');
    setJoining(false);
    setConnected(Boolean(socketRef.current?.connected));
  }

  return (
    <SocketContext.Provider value={{
      connected,
      joining,
      gameState,
      mySeatIndex: gameState?.mySeatIndex ?? -1,
      profile,
      setPlayerName: name => updateProfile(previous => ({ ...previous, name })),
      setAvatar: avatar => updateProfile(previous => ({ ...previous, avatar })),
      errorMsg,
      inviteCode: invitedRoom(),
      createRoom: (vsBots, totalRounds, difficulty) => attach('create_room', { vsBots, totalRounds, difficulty }),
      joinRoom: roomId => attach('join_room', { roomId }),
      leaveRoom,
      placeBid: bid => action('place_bid', { bid }),
      playCard: cardId => {
        if (connected) cardAudio.playCardSnap();
        return action('play_card', { cardId });
      },
      nextRound: () => action('next_round'),
      playAgain: () => action('play_again'),
      reaction,
      sendReaction: index => {
        if (connected) socketRef.current?.volatile.emit('table_reaction', { index });
      }
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
