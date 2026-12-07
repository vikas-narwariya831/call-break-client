export function inviteUrl(roomId) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set('room', roomId);
  return url.toString();
}

export function shareDestinations(url, text, title) {
  const link = (endpoint, params) => endpoint + '?' + new URLSearchParams(params);
  return [
    ['WhatsApp', link('https://wa.me/', { text: `${text} ${url}` })],
    ['Telegram', link('https://t.me/share/url', { url, text })],
    ['Facebook', link('https://www.facebook.com/sharer/sharer.php', { u: url })],
    ['X', link('https://x.com/intent/tweet', { text, url })],
    ['Reddit', link('https://www.reddit.com/submit', { url, title: text, type: 'LINK' })],
    ['Email', `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n${url}`)}`]
  ];
}
