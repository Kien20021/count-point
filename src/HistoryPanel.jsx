function formatTime(ts) {
  return new Date(ts).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  })
}

function describe(entry) {
  switch (entry.type) {
    case 'score':
      return `${entry.name} ${entry.delta > 0 ? '+1' : '-1'} → ${entry.score} điểm`
    case 'add':
      return `Thêm người chơi "${entry.name}"`
    case 'remove':
      return `Xóa người chơi "${entry.name}"`
    case 'rename':
      return `Đổi tên "${entry.from}" thành "${entry.name}"`
    case 'reset':
      return 'Đặt lại toàn bộ điểm về 0'
    case 'edit_score':
      return `Sửa điểm ${entry.name}: ${entry.from} → ${entry.to}`
    case 'billiard':
      return `${entry.scorerName} vào bi ${entry.ball} (+${entry.points}) · trừ ${entry.targetName} (-${entry.points})`
    case 'billiard_x3': {
      const multiplier = entry.multiplier ?? entry.targetNames.length
      return `${entry.scorerName} nhân ${multiplier} bi ${entry.ball} (+${entry.points * multiplier}) · trừ ${entry.targetNames.join(', ')} mỗi người (-${entry.points})`
    }
    default:
      return ''
  }
}

export default function HistoryPanel({ history, onClose, onClear }) {
  return (
    <div className="history-overlay" onClick={onClose}>
      <div className="history-panel" onClick={(e) => e.stopPropagation()}>
        <div className="history-header">
          <h2>Lịch sử</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng">
            ✕
          </button>
        </div>
        <div className="history-list">
          {history.length === 0 && <p className="history-empty">Chưa có lịch sử nào.</p>}
          {[...history].reverse().map((entry) => (
            <div className="history-item" key={entry.id}>
              <span className="history-time">{formatTime(entry.time)}</span>
              <span className="history-text">{describe(entry)}</span>
            </div>
          ))}
        </div>
        {history.length > 0 && (
          <button className="clear-history-btn" onClick={onClear}>
            Xóa lịch sử
          </button>
        )}
      </div>
    </div>
  )
}
