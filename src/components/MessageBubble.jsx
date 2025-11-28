// src/components/MessageBubble.jsx
export default function MessageBubble({ message, isOwn, isGroup }) {
  const date = new Date(message.timestamp);
  const time = isNaN(date.getTime())
    ? ""
    : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className={`message-row ${isOwn ? "own" : "other"}`}>
      {isGroup && (
        <div className="bubble-author">
          {message.from} {/* mostra sempre quem enviou */}
        </div>
      )}
      <div className={`message-bubble ${isOwn ? "own" : "other"}`}>
        {!isGroup && !isOwn && (
          <div className="bubble-author">{message.from}</div>
        )}
        <div className="bubble-text">{message.text}</div>
        <div className="bubble-meta">{time}</div>
      </div>
    </div>
  );
}
