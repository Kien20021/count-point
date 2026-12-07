const PLAYERS_KEY = 'scoreboard:players'
const HISTORY_KEY = 'scoreboard:history'

export const COLORS = [
  '#ff9142', // orange
  '#fbe84a', // yellow
  '#ff5c5c', // red
  '#4fc3f7', // blue
  '#5be68a', // green
  '#b388ff', // purple
]

const DEFAULT_PLAYERS = [
  { id: 'p1', name: 'Người chơi 1', score: 0 },
  { id: 'p2', name: 'Người chơi 2', score: 0 },
]

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function loadPlayers() {
  return read(PLAYERS_KEY, DEFAULT_PLAYERS)
}

export function savePlayers(players) {
  localStorage.setItem(PLAYERS_KEY, JSON.stringify(players))
}

export function loadHistory() {
  return read(HISTORY_KEY, [])
}

export function saveHistory(history) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
}
