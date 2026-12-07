import { useState } from 'react'
import { BALLS } from './billiards'

export default function BallModal({ scorer, otherPlayers, onClose, onConfirm }) {
  const [ball, setBall] = useState(null)
  const [targetId, setTargetId] = useState(null)
  const multiplier = otherPlayers.length

  function confirm() {
    if (!ball) return
    if (ball.x3) {
      onConfirm(ball, 'ALL')
      return
    }
    if (!targetId) return
    onConfirm(ball, targetId)
  }

  function back() {
    setBall(null)
    setTargetId(null)
  }

  function ballName(b) {
    return b.label ? b.label : `số ${b.number}`
  }

  return (
    <div className="history-overlay" onClick={onClose}>
      <div className="ball-modal" onClick={(e) => e.stopPropagation()}>
        <div className="history-header">
          <h2>
            {ball
              ? ball.x3
                ? `Xác nhận nhân ${multiplier}`
                : 'Trừ điểm của ai?'
              : `${scorer.name} vào bi số mấy?`}
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng">
            ✕
          </button>
        </div>

        {!ball && (
          <div className="ball-grid">
            {BALLS.map((b) => (
              <div className="ball-wrap" key={b.number}>
                <button className="ball" style={{ '--c': b.color }} onClick={() => setBall(b)}>
                  <span className={`ball-number${b.label ? ' ball-number--text' : ''}`}>
                    {b.label ?? b.number}
                  </span>
                  <span className="ball-points">+{b.points}</span>
                </button>
                {!b.noX3 && (
                  <button
                    className="x3-btn"
                    onClick={() => setBall({ ...b, x3: true, multiplier })}
                  >
                    Trừ cả {multiplier}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {ball && !ball.x3 && (
          <>
            <p className="ball-summary">
              Bi {ballName(ball)} → {scorer.name} <strong>+{ball.points}</strong>, chọn người bị
              trừ <strong>-{ball.points}</strong>
            </p>
            <div className="target-list">
              {otherPlayers.map((p) => (
                <button
                  key={p.id}
                  className={`target-item${targetId === p.id ? ' selected' : ''}`}
                  style={{ '--c': p.color }}
                  onClick={() => setTargetId(p.id)}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <div className="ball-actions">
              <button className="ball-back" onClick={back}>
                Quay lại
              </button>
              <button className="ball-confirm" disabled={!targetId} onClick={confirm}>
                Xác nhận
              </button>
            </div>
          </>
        )}

        {ball && ball.x3 && (
          <>
            <p className="ball-summary">
              Bi {ballName(ball)} nhân {multiplier} → {scorer.name}{' '}
              <strong>+{ball.points * multiplier}</strong>, tất cả người chơi còn lại mỗi người bị{' '}
              <strong>-{ball.points}</strong>
            </p>
            <div className="target-list">
              {otherPlayers.map((p) => (
                <div
                  className="target-item target-item--preview"
                  style={{ '--c': p.color }}
                  key={p.id}
                >
                  {p.name} <span className="target-delta">-{ball.points}</span>
                </div>
              ))}
            </div>
            <div className="ball-actions">
              <button className="ball-back" onClick={back}>
                Quay lại
              </button>
              <button className="ball-confirm" onClick={confirm}>
                Xác nhận
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
