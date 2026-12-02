import { useEffect, useState } from "react";
import { getResumenTickets } from "../../services/api";
import useAutoRefresh from "../../hooks/useAutoRefresh";

export default function TicketsBadge() {
  const [pendientes, setPendientes] = useState(0);

  const cargar = async () => {
    try {
      setPendientes((await getResumenTickets()).por_atender);
    } catch {
      /* conserva el ultimo valor */
    }
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useAutoRefresh(cargar, 15000);

  if (pendientes === 0) return null;
  return <span className="sidebar__badge">{pendientes > 9 ? "9+" : pendientes}</span>;
}