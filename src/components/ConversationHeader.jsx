// src/components/ConversationHeader.jsx
export default function ConversationHeader({
  contactName,
  isGroup,
  username,
}) {
  return (
    <header className="conversation-header">
      <div className="avatar-circle">
        {contactName.charAt(0).toUpperCase()}
      </div>
      <div>
        <div className="contact-name">{contactName}</div>
        <div className="contact-status">
          {isGroup ? "chat em grupo" : "chat privado"}
        </div>
      </div>
    </header>
  );
}
