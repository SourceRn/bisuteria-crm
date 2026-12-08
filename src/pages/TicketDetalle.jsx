import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../components/layout/Layout";
import { getTicket, responderTicket, cambiarEstadoTicket } from "../services/api";
import { etiquetaTicket } from "./Tickets";
import useAutoRefresh, { sinCambios } from "../hooks/useAutoRefresh";
import "./Tickets.css";
import { useAuth } from "../context/AuthContext";

const INTERVALO_MS = 3000;
const fechaHora = (f) => new Date(f).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });

export default function TicketDetalle() {
  const { id } = useParams();
  const { perfil } = useAuth();
  const puedeVerCliente = perfil?.rol !== "soporte";
  const [ticket, setTicket] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [hayNuevos, setHayNuevos] = useState(false);

  const chatRef = useRef(null);
  const pegadoAbajo = useRef(true);
  const ultimaPeticion = useRef(0);

  const cargar = useCallback(
    async (silencioso = false) => {
      const n = ++ultimaPeticion.current;
      try {
        const t = await getTicket(id);
        if (n !== ultimaPeticion.current) return;
        setTicket((prev) => (sinCambios(prev, t) ? prev : t));
      } catch (err) {
        if (!silencioso) setError(err.message);
      } finally {
        if (!silencioso) setCargando(false);
      }
    },
    [id]
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  useAutoRefresh(() => cargar(true), INTERVALO_MS, Boolean(ticket));

  const totalMensajes = ticket?.mensajes.length ?? 0;

  useEffect(() => {
    const el = chatRef.current;
    if (!el || totalMensajes === 0) return;
    if (pegadoAbajo.current) {
      el.scrollTop = el.scrollHeight;
      setHayNuevos(false);
    } else {
      setHayNuevos(true);
    }
  }, [totalMensajes]);

  function alHacerScroll() {
    const el = chatRef.current;
    const alFinal = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    pegadoAbajo.current = alFinal;
    if (alFinal) setHayNuevos(false);
  }

  function irAlFinal() {
    const el = chatRef.current;
    el.scrollTop = el.scrollHeight;
  }

  async function responder(e) {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      await responderTicket(id, mensaje);
      setMensaje("");
      pegadoAbajo.current = true;
      await cargar(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function cambiarEstado(estado) {
    if (estado === "cerrado" && !window.confirm("¿Cerrar este ticket? El cliente ya no podrá responder en él.")) return;
    setError(null);
    try {
      await cambiarEstadoTicket(id, estado);
      await cargar(true);
    } catch (err) {
      setError(err.message);
    }
  }

  if (cargando) return <Layout titulo="Ticket"><p>Cargando...</p></Layout>;
  if (!ticket) {
    return (
      <Layout titulo="Ticket">
        <p className="tk-error">{error || "No encontramos ese ticket."}</p>
        <Link to="/tickets" className="tk-link">← Volver</Link>
      </Layout>
    );
  }

  const cerrado = ticket.estado === "cerrado";

  return (
    <Layout titulo={`${ticket.folio_texto} · ${ticket.asunto}`}>
      <Link to="/tickets" className="tk-volver">← Atención a clientes</Link>

      <div className="tk-head">
        <div className="tk-cliente">
          {puedeVerCliente ? (
            <Link to={`/clientes/${ticket.cliente_id}`} className="tk-link">{ticket.cliente_nombre}</Link>
          ) : (
            <strong>{ticket.cliente_nombre}</strong>
          )}
          <span>{ticket.cliente_correo}</span>
          {ticket.cliente_telefono && <span>Tel. {ticket.cliente_telefono}</span>}
          {ticket.folio_orden && <span>Pedido relacionado: <strong>{ticket.folio_orden}</strong></span>}
        </div>
        <div className="tk-estado">
          <span className={`tk-badge tk-badge--${ticket.estado}`}>{etiquetaTicket(ticket.estado)}</span>
          {ticket.estado === "abierto" && <button className="tk-btn" onClick={() => cambiarEstado("en_proceso")}>Tomar ticket</button>}
          {cerrado && <button className="tk-btn" onClick={() => cambiarEstado("en_proceso")}>Reabrir</button>}
          {!cerrado && <button className="tk-btn tk-btn--ghost" onClick={() => cambiarEstado("cerrado")}>Cerrar ticket</button>}
        </div>
      </div>

      <div className="tk-chat-wrap">
        <div className="tk-chat" ref={chatRef} onScroll={alHacerScroll}>
          {ticket.mensajes.map((m) => (
            <div key={m.id} className={`tk-burbuja ${m.autor === "staff" ? "tk-burbuja--staff" : ""}`}>
              <p className="tk-burbuja__autor">{m.autor === "staff" ? m.usuario_nombre || "Atención" : ticket.cliente_nombre}</p>
              <p className="tk-burbuja__texto">{m.mensaje}</p>
              <p className="tk-burbuja__fecha">{fechaHora(m.fecha)}</p>
            </div>
          ))}
        </div>
        {hayNuevos && (
          <button className="tk-nuevos" onClick={irAlFinal}>
            Nuevos mensajes ↓
          </button>
        )}
      </div>

      {!cerrado && (
        <p className="tk-vivo">
          <span className="tk-vivo__punto" /> La conversación se actualiza automáticamente
        </p>
      )}

      {error && <p className="tk-error">{error}</p>}

      {cerrado ? (
        <p className="tk-nota">Ticket cerrado. Reábrelo para responder.</p>
      ) : (
        <form className="tk-form" onSubmit={responder}>
          <label>
            Tu respuesta al cliente
            <textarea required rows={3} maxLength={2000} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
          </label>
          <button type="submit" className="tk-btn" disabled={enviando || !mensaje.trim()}>
            {enviando ? "Enviando..." : "Enviar respuesta"}
          </button>
        </form>
      )}
    </Layout>
  );
}