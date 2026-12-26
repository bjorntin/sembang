const shapes = {
  cards: '<path d="m6 6-3 1a2 2 0 0 0-1 2l3 11a2 2 0 0 0 2 1l5-1"/><rect x="8" y="3" width="13" height="15" rx="2"/><path d="m12 13 2.5-6 2.5 6m-4-2h3"/>',
  tiles: '<rect x="2" y="4" width="8" height="6" rx="1.5"/><rect x="13" y="4" width="9" height="6" rx="1.5"/><rect x="2" y="14" width="13" height="6" rx="1.5"/><path d="M18 17h4m-2-2v4"/>',
  home: '<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  lesson: '<path d="M12 6C9 4 6 4 2 5v14q6-1.5 10 1 4-2.5 10-1V5c-4-1-7-1-10 1v14"/>',
  phrases: '<path d="M20 13a2 2 0 0 1-2 2h-7l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14q2 0 2 2ZM13 18h4l4 3v-3q1-1 1-2v-5M7 9h.1m4 0h.1m4 0h.1"/>',
  progress: '<path d="M4 20v-7h3v7zm7 0V9h3v11zm7 0V4h3v16z"/>',
  bookmark: '<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5z"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  repeat: '<path d="M3 9a9 9 0 1 1 0 6m0-12v6h6M12 7v5l3 2"/>',
  audio: '<path d="M3 9h4l5-5v16l-5-5H3ZM16 8q3 4 0 8m3-11q5 7 0 14"/>',
  play: '<path d="m6 4 13 8-13 8Z" fill="currentColor"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-3 0h6"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  install: '<path d="M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5"/>',
  greet: '<path d="M4 12q0 9 8 9t8-9v-1M8 9V7m8 2V7M9 14q3 4 6 0M3 3v4M1 5h4m14-2v4m-2-2h4"/>',
  food: '<path d="M2 11h20q-2 9-10 9T2 11Zm6 10h8m-6-10L17 2m-3 9 8-7M5 8c2-2-2-3 0-5"/>',
  drinks: '<path d="M5 8h14l-2 13H7ZM4 8h16M13 8l2-6h4M6 13q3-2 6 0t6 0"/>',
  prices: '<path d="M3 3h9l10 10-9 9L3 12Z"/><circle cx="8" cy="8" r="1.3"/>',
  ride: '<path d="M3 18v-6l3-7h12l3 7v6ZM4 11h16M6 15h2m8 0h2M5 18v2m14-2v2"/>',
  directions: '<path d="m3 11 18-8-8 18-2-8Z"/>',
  shop: '<path d="m8 4-6 3 3 6 3-2v10h8V11l3 2 3-6-6-3q-4 5-8 0Z"/>',
  plans: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 2 4-4"/>',
  help: '<path d="M9 6V5q0-3 3-3t3 3v1M4 21V11a8 6 0 0 1 16 0v10ZM8 20v-6h8v6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  tip: '<path d="M9 18q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4Zm1 3h4"/>',
  sound: '<path d="M3 14v-4m4 8V6m5 16V2m5 15V7m4 7v-4"/>',
  swap: '<path d="M3 8h17l-4-4m5 12H4l4 4"/>'
}

export const icon = (name, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"
 fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`

export function flag(lang) {
  return `<svg aria-hidden="true" width="24" height="16" viewBox="0 0 24 16" class="flag">
    <rect width="24" height="16" fill="white"/><rect width="24" height="8" fill="#e53542"/>
    ${lang === 'ms' ? '<path fill="white" d="M5.8 1.3a2.9 2.9 0 1 0 0 5.4 3.2 3.2 0 0 1 0-5.4Z"/><path stroke="white" stroke-width=".95" stroke-linecap="round" d="M7 2h.01m1.9 1.4h.01m-.75 2h.01m-2.4 0h.01m-.75-2h.01"/>' : ''}
    </svg>`
}
