import { supabase } from "./supabase";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request(path, options = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Error ${res.status}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

// Clientes
export const getClientes = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/clientes${query ? `?${query}` : ""}`);
};
export const getCliente = (id) => request(`/clientes/${id}`);
export const crearCliente = (datos) =>
  request("/clientes", { method: "POST", body: JSON.stringify(datos) });
export const actualizarCliente = (id, datos) =>
  request(`/clientes/${id}`, { method: "PUT", body: JSON.stringify(datos) });
export const actualizarEtapaCliente = (id, etapa_crm) =>
  request(`/clientes/${id}/etapa`, { method: "PUT", body: JSON.stringify({ etapa_crm }) });
export const eliminarCliente = (id) =>
  request(`/clientes/${id}`, { method: "DELETE" });

// Interacciones
export const getInteraccionesDeCliente = (clienteId) =>
  request(`/clientes/${clienteId}/interacciones`);
export const crearInteraccion = (datos) =>
  request("/interacciones", { method: "POST", body: JSON.stringify(datos) });

// Metricas
export const getMetricas = (dias) =>
  request(`/metricas${dias ? `?dias=${dias}` : ""}`);

// Usuarios
export const getUsuarioActual = () => request("/usuarios/me");
export const getMiActividad = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/usuarios/me/actividad${query ? `?${query}` : ""}`);
};
export const getUsuarios = () => request("/usuarios");
export const crearUsuarioAdmin = (datos) =>
  request("/usuarios", { method: "POST", body: JSON.stringify(datos) });
export const actualizarUsuarioAdmin = (id, datos) =>
  request(`/usuarios/${id}`, { method: "PUT", body: JSON.stringify(datos) });
export const eliminarUsuarioAdmin = (id) =>
  request(`/usuarios/${id}`, { method: "DELETE" });

// Evaluaciones (snapshots historicos)
export const getEvaluaciones = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/evaluaciones${query ? `?${query}` : ""}`);
};

// Pedidos (vista de consulta sobre interacciones tipo "Pedido")
export const getPedidos = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/pedidos${query ? `?${query}` : ""}`);
};
export const getResumenPedidos = () => request("/pedidos/resumen");

// Atencion a clientes (tickets)
export const getTickets = (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return request(`/tickets${q ? `?${q}` : ""}`);
};
export const getResumenTickets = () => request("/tickets/resumen");
export const getTicket = (id) => request(`/tickets/${id}`);
export const responderTicket = (id, mensaje) =>
  request(`/tickets/${id}/mensajes`, { method: "POST", body: JSON.stringify({ mensaje }) });
export const cambiarEstadoTicket = (id, estado) =>
  request(`/tickets/${id}/estado`, { method: "PUT", body: JSON.stringify({ estado }) });