import { useAuth } from "../context/AuthContext";
import "./Login.css";

const ERP_URL = import.meta.env.VITE_ERP_URL || "http://localhost:5177";
const ETIQUETAS = { admin: "Administrador", ventas: "Ventas", logistica: "Logística" };

export default function SinAcceso() {
  const { perfil, logout } = useAuth();

  return (
    <div className="login">
      <div className="login__card">
        <h1 className="login__title">Sin acceso</h1>
        <p className="login__subtitle">
          Tu rol ({ETIQUETAS[perfil?.rol] || "sin rol"}) no tiene permiso para usar el CRM.
        </p>
        <button className="login__submit" onClick={() => (window.location.href = ERP_URL)}>
          Ir al ERP
        </button>
        <button className="login__submit" onClick={logout}>
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}