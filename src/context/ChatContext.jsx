// src/context/ChatContext.jsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import { createStompClient } from "../services/websocket.js";
import {
  fetchHistory,
  fetchGroups,
  createGroup,
  fetchGroupHistory,
//   addMemberToGroup,
} from "../services/chatApi.js";

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  // === AUTH ===
  const [token, setToken] = useState(sessionStorage.getItem("token") || null);
  const [username, setUsername] = useState(sessionStorage.getItem("username") || "");

  const loggedIn = !!token;

  const authorizedFetch = async (url, options = {}) => {
    return fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
  };

  const login = async (username, password) => {
    const res = await fetch("http://localhost:8082/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },  
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) throw new Error("Credenciais inválidas");

    const data = await res.json();
    setToken(data.token);
    setUsername(data.username);

    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("username", data.username);
  };

  const register = async (username, password) => {
    const res = await fetch("http://localhost:8082/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) throw new Error("Erro ao registrar");

    const data = await res.json();
    setToken(data.token);
    setUsername(data.username);

    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("username", data.username);
  };

  const logout = () => {
    setToken(null);
    setUsername("");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("username");
    if (client) client.deactivate();
    setClient(null);
  };

  // === SOCKET ===
  const [client, setClient] = useState(null);
  const [connected, setConnected] = useState(false);

  const connectSocket = useCallback(() => {
    if (!token || !username) return;

    const stompClient = createStompClient({
      username,
      token,
      onConnected: () => {
        setConnected(true);
        stompClient.subscribe("/user/queue/messages", (frame) => {
          const msg = JSON.parse(frame.body);
          pushMessagePrivate(normalizeMessage(msg));
        });
        loadGroups();
      },
      onDisconnected: () => {
        setConnected(false);
      },
    });

    stompClient.activate();
    setClient(stompClient);
  }, [token, username]);

  useEffect(() => {
    if (loggedIn) connectSocket();
  }, [loggedIn, connectSocket]);


  //Lista De Contatos

  
  const [contacts,setContacts] = useState([]);

  const fetchContatos = async (me)=>{
    const contatos = await authorizedFetch(`http://localhost:8082/users/${me}/contacts`)
    console.log(contatos.data??[])
    setContacts(contatos.data??[])
  }


  const adicionarContato = async (me,contato)=>{
    const contatos = await fetch(`http://localhost:8082/users/addContato/${me}/${contato}`,{
    method: "POST",
    headers: {
        Authorization: `Bearer ${token}`,
      },
  })
    setContacts(contatos.data?contatos.data:[])
  }



  // === MESSAGES ===
  const [messages, setMessages] = useState([]);

  const normalizeMessage = (msg) => {
    return {
      id: msg.id || crypto.randomUUID(),
      type: msg.groupId ? "group" : "private",
      groupId: msg.groupId || null,
      from: msg.from || msg.fromUser,
      to: msg.to || msg.toUser || null,
      text: msg.text,
      timestamp: msg.timestamp || new Date().toISOString(),
    };
  };

  const pushMessage = (msg) => {
    setMessages((prev) => [...prev, msg]);
  };

  const pushMessagePrivate = (msg) =>{
    setMessagesForCurrentContact((prev) => [...prev, msg])
  }

  const pushGroupMessage = (msg) =>{
    setMessagesForCurrentGroup((prev) => [...prev, msg])
  }

  // === PRIVATE CHAT ===
  const [currentContact, setCurrentContact] = useState("");

    const [messagesForCurrentContact,setMessagesForCurrentContact] = useState([])




  const loadPrivateHistory = async () => {
    if (!currentContact || !username) return;
    const res = await authorizedFetch(
      `http://localhost:8082/history/${username}/${currentContact}`
    );
    const list = await res.json();
    const normalized = list.map(normalizeMessage);
    
    setMessagesForCurrentContact((prev) => {
      const filtered = prev.filter(
        (m) =>
          !(
            m.type === "private" &&
            ((m.from === username && m.to === currentContact) ||
              (m.from === currentContact && m.to === username))
          )
      );
      return [...filtered, ...normalized];
    });
    
  };

  useEffect(() => {
    if (loggedIn) loadPrivateHistory(),fetchContatos(username)
  }, [currentContact]);

  const sendPrivateMessage = (text) => {
    console.log(currentContact)
    if (!client || !currentContact) return;
    client.publish({
      destination: "/app/private-message",
      body: JSON.stringify({
        fromUser:username,
        toUser: currentContact,
        text,
      }),
    });
    console.log("passou")

    pushMessagePrivate(
      normalizeMessage({
        fromUser: username,
        toUser: currentContact,
        text,
      })
    );
  };

  // === GROUPS ===
  const [groups, setGroups] = useState([]);
  const [currentGroup, setCurrentGroup] = useState(null);

  const [messagesForCurrentGroup,setMessagesForCurrentGroup] = useState([])

  const loadGroups = async () => {
    if (!token) return;
    const res = await authorizedFetch("http://localhost:8082/groups");
    const list = await res.json();
    setGroups(list);
  };

  const enterGroup = async (group) => {
    setCurrentGroup(group);
    setCurrentContact("");

    if (!client) return;

    // carregar histórico
    const res = await authorizedFetch(
      `http://localhost:8082/groups/${group.id}/history`
    );
    const list = await res.json();
    const normalized = list.map(normalizeMessage);

    setMessagesForCurrentGroup((prev) => [
      ...prev.filter((m) => m.groupId !== group.id),
      ...normalized,
    ]);

    // assinar
    client.subscribe(`/topic/grupos/${group.id}`, (frame) => {
      const msg = JSON.parse(frame.body);
      console.log(msg)
      pushMessage(normalizeMessage(msg));
    });
  };

  const sendGroupMessage = (text) => {
    if (!client || !currentGroup) return;
    client.publish({
      destination: `/app/grupo/${currentGroup.id}/mensagem`,
      body: JSON.stringify({ text }),
    });
    pushMessage(
      normalizeMessage({
        groupId: currentGroup.id,
        fromUser: username,
        text,
      })
    );
  };

  const createNewGroup = async (name) => {
    const res = await authorizedFetch("http://localhost:8082/groups", {
      method: "POST",
      body: JSON.stringify({ name }),
      headers: { "Content-Type": "application/json" },
    });

    const group = await res.json();
    setGroups((g) => [...g, group]);
    enterGroup(group);
  };

  const value = {
    token,
    username,
    login,
    register,
    logout,
    loggedIn,
    contacts,
    adicionarContato,
    messagesForCurrentContact,
    messagesForCurrentGroup,

    currentContact,
    setCurrentContact,
    sendPrivateMessage,
    privateMessages: messages.filter((m) =>
      currentContact
        ? (m.from === username && m.to === currentContact) ||
          (m.to === username && m.from === currentContact)
        : false
    ),

    groups,
    currentGroup,
    enterGroup,
    createNewGroup,
    sendGroupMessage,
    groupMessages: messages.filter((m) =>
      currentGroup ? m.groupId === currentGroup.id : false
    ),
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  return useContext(ChatContext);
}
