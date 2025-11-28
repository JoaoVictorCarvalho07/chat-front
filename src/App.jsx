// src/App.jsx
import { useChat } from "./context/ChatContext.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ChatLayout from "./components/ChatLayout.jsx";

export default function App() {
  const { loggedIn } = useChat();

  return loggedIn ? <ChatLayout /> : <LoginPage />;
}
