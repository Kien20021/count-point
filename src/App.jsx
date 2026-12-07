import { useEffect, useRef, useState } from 'react'
import { COLORS, loadPlayers, savePlayers, loadHistory, saveHistory } from './storage'
import { playBeep } from './beep'
import HistoryPanel from './HistoryPanel'
import BallModal from './BallModal'
import './App.css'

let nextId = 0
function makeId() {
  nextId += 1
  return `player-${Date.now()}-${nextId}`
}

export default function App() {
  const [players, setPlayers] = useState(loadPlayers)
  const [history, setHistory] = useState(loadHistory)
  const [showHistory, setShowHistory] = useState(false)
  const [ballForId, setBallForId] = useState(null)
  const [editingAll, setEditingAll] = useState(false)
  const [canUndo, setCanUndo] = useState(false)
  const renameDraft = useRef({})
  const scoreDraft = useRef({})
  const lastSnapshot = useRef(null)

  useEffect(() => savePlayers(players), [players])
  useEffect(() => saveHistory(history), [history])

  function logEntry(entry) {
    setHistory((h) => [...h, { id: makeId(), time: Date.now(), ...entry }])
  }

  function saveSnapshot() {
    lastSnapshot.current = { players, history }
    setCanUndo(true)
  }

  function undo() {
    if (!lastSnapshot.current) return
    const { players: prevPlayers, history: prevHistory } = lastSnapshot.current
    setPlayers(prevPlayers)
    setHistory(prevHistory)
    lastSnapshot.current = null
    setCanUndo(false)
  }

  function openBallModal(id) {
    if (players.length < 2) {
      window.alert('Cần ít nhất 2 người chơi để ghi điểm bi-a.')
      return
    }
    setBallForId(id)
  }

  function applyBilliard(ball, targetId) {
    const scorer = players.find((p) => p.id === ballForId)
    if (!scorer) return
    const ballName = ball.label ? ball.label : `số ${ball.number}`

    if (targetId === 'ALL') {
      const others = players.filter((p) => p.id !== scorer.id)
      const multiplier = ball.multiplier ?? others.length
      const scorerScore = scorer.score + ball.points * multiplier
      saveSnapshot()
      setPlayers((prev) =>
        prev.map((p) => {
          if (p.id === scorer.id) return { ...p, score: scorerScore }
          return { ...p, score: p.score - ball.points }
        }),
      )
      logEntry({
        type: 'billiard_x3',
        ball: ballName,
        points: ball.points,
        multiplier,
        scorerName: scorer.name,
        targetNames: others.map((p) => p.name),
      })
      playBeep(880)
      setBallForId(null)
      return
    }

    const target = players.find((p) => p.id === targetId)
    if (!target) return

    const scorerScore = scorer.score + ball.points
    const targetScore = target.score - ball.points
    saveSnapshot()
    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id === scorer.id) return { ...p, score: scorerScore }
        if (p.id === target.id) return { ...p, score: targetScore }
        return p
      }),
    )
    logEntry({
      type: 'billiard',
      ball: ballName,
      points: ball.points,
      scorerName: scorer.name,
      targetName: target.name,
    })
    playBeep(880)
    setBallForId(null)
  }

  function addPlayer() {
    const name = `Người chơi ${players.length + 1}`
    saveSnapshot()
    setPlayers((prev) => [...prev, { id: makeId(), name, score: 0 }])
    logEntry({ type: 'add', name })
  }

  function removePlayer(id) {
    const player = players.find((p) => p.id === id)
    if (!player) return
    if (!window.confirm(`Xóa "${player.name}" khỏi bảng điểm?`)) return
    saveSnapshot()
    setPlayers((prev) => prev.filter((p) => p.id !== id))
    logEntry({ type: 'remove', name: player.name })
  }

  function commitRename(id) {
    const draft = renameDraft.current[id]
    if (draft === undefined) return
    const player = players.find((p) => p.id === id)
    const trimmed = draft.trim()
    if (player && trimmed && trimmed !== player.name) {
      saveSnapshot()
      logEntry({ type: 'rename', from: player.name, name: trimmed })
      setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, name: trimmed } : p)))
    }
    delete renameDraft.current[id]
  }

  function commitAllScores() {
    const changes = []
    const updated = players.map((p) => {
      const draft = scoreDraft.current[p.id]
      if (draft === undefined) return p
      const parsed = parseInt(draft, 10)
      if (Number.isNaN(parsed) || parsed === p.score) return p
      changes.push({ name: p.name, from: p.score, to: parsed })
      return { ...p, score: parsed }
    })
    if (changes.length > 0) {
      saveSnapshot()
      setPlayers(updated)
      changes.forEach((c) => logEntry({ type: 'edit_score', ...c }))
    }
    scoreDraft.current = {}
    setEditingAll(false)
  }

  function resetAll() {
    if (players.every((p) => p.score === 0)) return
    if (!window.confirm('Đặt lại toàn bộ điểm về 0?')) return
    saveSnapshot()
    setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })))
    logEntry({ type: 'reset' })
  }

  function clearHistory() {
    if (!window.confirm('Xóa toàn bộ lịch sử?')) return
    saveSnapshot()
    setHistory([])
  }

  const coloredPlayers = players.map((p, idx) => ({ ...p, color: COLORS[idx % COLORS.length] }))

  return (
    <div className="app">
      <header className="app-header">
        <h1>Đếm Điểm</h1>
        <button className="history-toggle" onClick={() => setShowHistory(true)}>
          Lịch sử
        </button>
      </header>

      <div className="board">
        <div className="toolbar">
          <button className="tool-btn" onClick={addPlayer} aria-label="Thêm người chơi">
            +
          </button>
          <button
            className="tool-btn"
            onClick={() => (editingAll ? commitAllScores() : setEditingAll(true))}
            aria-label={editingAll ? 'Lưu điểm tất cả' : 'Sửa điểm tất cả người chơi'}
          >
            {editingAll ? '✓' : '✎'}
          </button>
          <button className="tool-btn" onClick={resetAll} aria-label="Đặt lại điểm">
            ⟳
          </button>
          <button
            className="tool-btn"
            onClick={undo}
            disabled={!canUndo}
            aria-label="Hoàn tác thao tác gần nhất"
          >
            ↩
          </button>
        </div>

        <div className="rows">
          {coloredPlayers.map((player) => {
            return (
              <div className="row" style={{ '--c': player.color }} key={player.id}>
                <button
                  className="remove-btn"
                  onClick={() => removePlayer(player.id)}
                  aria-label={`Xóa ${player.name}`}
                >
                  ×
                </button>
                <input
                  className="name-input"
                  defaultValue={player.name}
                  onChange={(e) => {
                    renameDraft.current[player.id] = e.target.value
                  }}
                  onBlur={() => commitRename(player.id)}
                />
                {editingAll ? (
                  <input
                    className="score-input"
                    type="number"
                    defaultValue={player.score}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      scoreDraft.current[player.id] = e.target.value
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitAllScores()
                    }}
                  />
                ) : (
                  <span className="score">{player.score}</span>
                )}
                <button
                  className="step-btn"
                  onClick={() => openBallModal(player.id)}
                  aria-label={`Ghi điểm bi-a cho ${player.name}`}
                >
                  +
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {showHistory && (
        <HistoryPanel
          history={history}
          onClose={() => setShowHistory(false)}
          onClear={clearHistory}
        />
      )}

      {ballForId && (
        <BallModal
          scorer={coloredPlayers.find((p) => p.id === ballForId)}
          otherPlayers={coloredPlayers.filter((p) => p.id !== ballForId)}
          onClose={() => setBallForId(null)}
          onConfirm={applyBilliard}
        />
      )}
    </div>
  )
}
