import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SinAcceso from "../pages/SinAcceso";

const RUTAS_SOPORTE = ["/tickets", "/mi-actividad"];

export default function ProtectedRoute({ children }) {
  const { session, perfil, cargando } = useAuth();
  const { pathname } = useLocation();

  if (cargando) return <div style={{ padding: 40 }}>Cargando...</div>;
  if (!session) return <Navigate to="/login" replace />;
  if (perfil?.rol === "logistica") return <SinAcceso />;

  // Soporte trabaja solo con tickets y su propia actividad: cualquier otra ruta lo lleva a la bandeja
  if (perfil?.rol === "soporte" && !RUTAS_SOPORTE.some((r) => pathname === r || pathname.startsWith(`${r}/`))) {
    return <Navigate to="/tickets" replace />;
  }

  return children;
}