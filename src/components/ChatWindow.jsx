// src/components/ChatWindow.jsx
import { useChat } from "../context/ChatContext.jsx";
import ConversationHeader from "./ConversationHeader.jsx";
import MessageBubble from "./MessageBubble.jsx";
import MessageInput from "./MessageInput.jsx";

export default function ChatWindow() {
  const {
    username,
    currentContact,
    currentGroup,
    messagesForCurrentContact,
    messagesForCurrentGroup,
  } = useChat();

  if (!currentContact && !currentGroup) {
    return (
      <main className="chat-window empty">
        <div className="empty-state">
          <h2>Bem-vinda ao chatzinho ✨</h2>
          <p>
            Selecione uma conversa privada ou um grupo na barra lateral para
            começar a bater papo.
          </p>
        </div>
      </main>
    );
  }

  const isGroup = !!currentGroup;
  const contactName = isGroup ? currentGroup.name : currentContact;
  const messages = isGroup
    ? messagesForCurrentGroup
    : messagesForCurrentContact;

  return (
    <main className="chat-window">
      <ConversationHeader
        contactName={contactName}
        isGroup={isGroup}
        username={username}
      />

      <div className="messages-container">
        {messages?.length === 0 && (
          <div className="empty-conversation">
            <p>Nenhuma mensagem ainda. Comece a conversa! 👋</p>
          </div>
        )}
        {messages?.map((m) => (
          <MessageBubble
            key={m.id}
            message={m}
            isOwn={m.from === username}
            isGroup={isGroup}
          />
        ))}
      </div>

      <MessageInput />
    </main>
  );
}
