// src/pages/LoginPage.jsx
import { useState } from "react";
import { useChat } from "../context/ChatContext.jsx";

export default function LoginPage() {
  const { login, register } = useChat();
  const [isRegister, setIsRegister] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (isRegister) {
        await register(username, password);
      } else {
        await login(username, password);
      }
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="login-page">
      <h1>{isRegister ? "Criar Conta" : "Entrar no Chat"}</h1>

      <form className="login-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Usuário"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">
          {isRegister ? "Registrar" : "Entrar"}
        </button>
      </form>

      <p
        className="toggle-auth"
        onClick={() => setIsRegister(!isRegister)}
      >
        {isRegister
          ? "Já tem conta? Entre"
          : "Não tem conta? Registre-se"}
      </p>
    </div>
  );
}
