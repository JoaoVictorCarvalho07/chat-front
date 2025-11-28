// src/components/MessageInput.jsx
import { useState } from "react";
import { useChat } from "../context/ChatContext.jsx";

export default function MessageInput() {
  const [text, setText] = useState("");
  const {
    sendPrivateMessage,
    sendGroupMessage,
    currentContact,
    currentGroup,
  } = useChat();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    if (currentGroup) {
      sendGroupMessage(text.trim());
    } else if (currentContact) {
      sendPrivateMessage(text.trim());
    }

    setText("");
  };

  const targetLabel = currentGroup
    ? currentGroup.name
    : currentContact || "destinatário";

  return (
    <form className="message-input-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder={`Mensagem para ${targetLabel}...`}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit">Enviar</button>
    </form>
  );
}
