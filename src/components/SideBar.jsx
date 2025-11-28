// src/components/Sidebar.jsx
import { useState } from "react";
import { useChat } from "../context/ChatContext.jsx";

export default function Sidebar() {
  const {
    username,
    contacts,
    adicionarContato,
    setCurrentContact,
    currentContact,
    groups,
    currentGroup,
    enterGroup,
    createNewGroup,
    setCurrentGroup,
    logout,
    
  } = useChat();

  const [newContact, setNewContact] = useState("");
  const [newGroupName, setNewGroupName] = useState("");

  const handleStartChat = (e) => {
    e.preventDefault();
    if (!newContact || newContact === username) return; 

    
    if(currentGroup)setCurrentGroup(null); // desmarca grupo

    
    if(!(contacts?.indexOf(newContact) > -1)){
      adicionarContato(username,newContact)
    console.log("adicionando: " , newContact)}
    setCurrentContact(newContact);

  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    await createNewGroup(newGroupName);
    setNewGroupName("");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="avatar-circle">
          {username?.charAt(0)?.toUpperCase()}
        </div>
<div>
  <div className="sidebar-title">Conectado como</div>

  <div className="user-row">
    <div className="sidebar-username">@{username}</div>
    <button className="logout-btn" onClick={()=>{
logout()
    }}>sair</button>
  </div>

</div>
      </div>

      {/* Conversa privada */}
      <form className="new-chat-form" onSubmit={handleStartChat}>
        <input
          type="text"
          placeholder="Conversar com..."
          value={newContact}
          onChange={(e) => setNewContact(e.target.value)}
        />
        <button type="submit">Abrir</button>
      </form>

      <div className="sidebar-section-title">Conversas privadas</div>
      <ul className="contact-list">
        {contacts?.length === 0 && (
          <li className="contact-empty">
            Ainda não há conversas privadas.
          </li>
        )}
        {contacts?.map((c) => (
          <li
            key={c}
            className={
              "contact-item" +
              (currentContact === c && !currentGroup ? " active" : "")
            }
            onClick={() => {
              setCurrentGroup(null);
              setCurrentContact(c);
            }}
          >
            <div className="avatar-circle small">
              {c.charAt(0).toUpperCase()}
            </div>
            <span>{c}</span>
          </li>
        ))}
      </ul>

      {/* Grupos */}
      <div className="sidebar-section-title" style={{ marginTop: "1rem" }}>
        Grupos
      </div>

      <form className="new-chat-form" onSubmit={handleCreateGroup}>
        <input
          type="text"
          placeholder="Nome do grupo..."
          value={newGroupName}
          onChange={(e) => setNewGroupName(e.target.value)}
        />
        <button type="submit">Criar</button>
      </form>

      <ul className="contact-list">
        {groups.length === 0 && (
          <li className="contact-empty">Nenhum grupo criado ainda.</li>
        )}
        {groups.map((g) => (
          <li
            key={g.id}
            className={
              "contact-item" +
              (currentGroup && currentGroup.id === g.id ? " active" : "")
            }
            onClick={() => enterGroup(g)}
          >
            <div className="avatar-circle small">
              {g.name.charAt(0).toUpperCase()}
            </div>
            <span>{g.name}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
