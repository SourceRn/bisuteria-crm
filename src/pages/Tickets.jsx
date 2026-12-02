import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/layout/Layout";
import { getTickets, getResumenTickets } from "../services/api";
import "./Tickets.css";
import useAutoRefresh, { sinCambios } from "../hooks/useAutoRefresh";

const ESTADOS = [
  { id: "abierto", label: "Abierto" },
  { id: "en_proceso", label: "En proceso" },
  { id: "respondido", label: "Respondido" },
  { id: "cerrado", label: "Cerrado" },
];

export const etiquetaTicket = (estado) => ESTADOS.find((e) => e.id === estado)?.label || estado;

export default function Tickets() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [estado, setEstado] = useState("");
  const [buscar, setBuscar] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const params = {};
      if (estado) params.estado = estado;
      if (buscar) params.buscar = buscar;

      Promise.all([getTickets(params), getResumenTickets()])
        .then(([lista, r]) => {
          setTickets(lista);
          setResumen(r);
        })
        .catch((err) => setError(err.message))
        .finally(() => setCargando(false));
    }, 300);
    return () => clearTimeout(t);
  }, [estado, buscar]);

    // Tickets nuevos y cambios de estado aparecen solos
  useAutoRefresh(async () => {
    const params = {};
    if (estado) params.estado = estado;
    if (buscar) params.buscar = buscar;

    const [lista, r] = await Promise.all([getTickets(params), getResumenTickets()]);
    setTickets((prev) => (sinCambios(prev, lista) ? prev : lista));
    setResumen((prev) => (sinCambios(prev, r) ? prev : r));
  }, 8000);

  return (
    <Layout titulo="Atención a clientes">
      {resumen && (
        <div className="tk-resumen">
          {ESTADOS.map((e) => (
            <button key={e.id} className={`tk-card ${estado === e.id ? "is-activa" : ""}`} onClick={() => setEstado(estado === e.id ? "" : e.id)}>
              <span className="tk-card__label">{e.label}</span>
              <span className="tk-card__value">{resumen[e.id]}</span>
            </button>
          ))}
        </div>
      )}

      <div className="tk-toolbar">
        <input type="text" className="tk-search" placeholder="Buscar por folio, cliente o asunto..." value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        <select className="tk-filter" value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => (
            <option key={e.id} value={e.id}>{e.label}</option>
          ))}
        </select>
      </div>

      {error && <p className="tk-error">Error: {error}</p>}

      {cargando ? (
        <p>Cargando...</p>
      ) : (
        <div className="table-scroll">
          <table className="tk-table">
            <thead>
              <tr><th>Ticket</th><th>Cliente</th><th>Asunto</th><th>Mensajes</th><th>Actualizado</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id} className="tk-row" onClick={() => navigate(`/tickets/${t.id}`)}>
                  <td><span className="tk-link">{t.folio_texto}</span></td>
                  <td>{t.cliente_nombre}</td>
                  <td>{t.asunto}</td>
                  <td>{t.mensajes}</td>
                  <td>{new Date(t.actualizado).toLocaleDateString("es-MX", { day: "2-digit", month: "short" })}</td>
                  <td><span className={`tk-badge tk-badge--${t.estado}`}>{etiquetaTicket(t.estado)}</span></td>
                </tr>
              ))}
              {tickets.length === 0 && (
                <tr><td colSpan={6} className="tk-empty">No hay tickets con esos filtros.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}