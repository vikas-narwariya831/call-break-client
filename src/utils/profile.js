const PROFILE_KEY = 'callbreak_profile';
export const DAILY_TARGET = 3;

export function readProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY));
    if (saved?.token) return saved;
  } catch {
    // A damaged profile can be replaced locally.
  }
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  return {
    token,
    name: localStorage.getItem('callbreak_player_name') || 'Player',
    avatar: null,
    wins: 0,
    exactBids: 0,
    daily: {},
    recorded: {}
  };
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function dayKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
}

export function recordResults(profile, results) {
  const fresh = results.filter(result => !profile.recorded[result.id]);
  if (!fresh.length) return profile;
  const next = { ...profile, daily: { ...profile.daily }, recorded: { ...profile.recorded } };
  for (const result of fresh) {
    next.recorded[result.id] = true;
    if (result.win) next.wins++;
    if (result.exact) {
      next.exactBids++;
      const day = dayKey(new Date(result.at));
      next.daily[day] = (next.daily[day] || 0) + 1;
    }
  }
  return next;
}

export function dailyProgress(profile, date = new Date()) {
  const cursor = new Date(date);
  const exactToday = profile.daily[dayKey(cursor)] || 0;
  if (exactToday < DAILY_TARGET) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while ((profile.daily[dayKey(cursor)] || 0) >= DAILY_TARGET) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { exactToday, streak };
}
