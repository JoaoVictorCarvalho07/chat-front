// src/services/websocket.js
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

export function createStompClient({ username, token, onConnected, onDisconnected }) {
  const socketFactory = () =>
    new SockJS(`http://localhost:8082/ws-chat?token=${encodeURIComponent(token)}`);

  return new Client({
    webSocketFactory: socketFactory,  
    reconnectDelay: 5000,
    onConnect: onConnected,
    onDisconnect: onDisconnected,
  });
}