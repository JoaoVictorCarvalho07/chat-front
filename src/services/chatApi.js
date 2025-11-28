// src/services/chatApi.js

// Se preferir usar proxy do Vite, pode deixar API_BASE = ''.
// Como você já configurou CORS, vamos usar a URL absoluta:
const API_BASE = "http://localhost:8082";

export async function fetchHistory(user1, user2) {
  const res = await fetch(
    `${API_BASE}/history/${encodeURIComponent(user1)}/${encodeURIComponent(
      user2
    )}`
  ,
{headers: {
        Authorization: `Bearer ${token}`,
      },});
  if (!res.ok) {
    throw new Error("Erro ao buscar histórico privado");
  }
  return res.json();
}

// ==== GRUPOS ====

// lista todos os grupos
export async function fetchGroups() {
  const res = await fetch(`${API_BASE}/groups`,{headers: {
        Authorization: `Bearer ${token}`,
      },});
  if (!res.ok) {
    throw new Error("Erro ao buscar grupos");
  }
  return res.json();
}

// cria um grupo simples com nome e membros
export async function createGroup(name, members) {
  const res = await fetch(`${API_BASE}/groups`, {
    method: "POST",
    headers: {
        Authorization: `Bearer ${token}`,
      },
    body: JSON.stringify({ name, members }),
  });
  if (!res.ok) {
    throw new Error("Erro ao criar grupo");
  }
  return res.json();
}

// histórico de mensagens de um grupo
export async function fetchGroupHistory(groupId) {
  const res = await fetch(`${API_BASE}/groups/${groupId}/history`,
    {
        headers: {
            Authorization: `Bearer ${token}`,

      },
    
    });
  if (!res.ok) {
    throw new Error("Erro ao buscar histórico do grupo");
  }
  return res.json();
}
