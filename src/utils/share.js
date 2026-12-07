export function inviteUrl(roomId) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set('room', roomId);
  return url.toString();
}

export function whatsappUrl(message) {
  return 'https://wa.me/?text=' + encodeURIComponent(message);
}

export function inviteOnWhatsApp(roomId) {
  return whatsappUrl('Mere Call Break table par aao! ' + inviteUrl(roomId));
}

export function resultMessage(result, roomId) {
  return (result.won
    ? result.score + ' points se Call Break jeeta! Mujhe haraake dikhao.'
    : 'Call Break mein ' + result.score + ' points bane. Agla game mere saath?')
    + ' ' + inviteUrl(roomId);
}
