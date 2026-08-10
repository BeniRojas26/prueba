import { Calendar, MapPin, Users, Clock, User, GlassWater, Loader2 } from "lucide-react";
import { useClientEvent } from "../hooks/useClientEvent";
import "./MiEvento_pc.css";

const formatDate = (value) => value ? new Date(value).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" }) : "Por definir";

export default function MiEvento() {
  const { data, loading, error, reload } = useClientEvent();
  const event = data?.eventoSeleccionado;
  const client = data?.cliente;

  const getEventStatusConfig = (status) => {
    if (status === "Próximo" || status === "Confirmado") {
      return {
        text: "Confirmado",
        badgeText: "Confirmado",
        badgeClass: "badge-confirmed"
      };
    }
    return {
      text: "En planeación",
      badgeText: "Pendiente",
      badgeClass: "badge-pending"
    };
  };

  const statusConfig = getEventStatusConfig(event?.estado_evento);

  if (loading) return <main className="main-content"><Loader2 className="spinner" /> Cargando tu evento...</main>;
  if (error) return <main className="main-content"><p>{error}</p><button onClick={reload}>Reintentar</button></main>;
  if (!event) return <main className="main-content"><header className="page-header"><h1>Mi Evento</h1></header><div className="card">Aún no tienes un evento activo.</div></main>;

  return <main className="main-content">
    <header className="page-header"><h1>Mi Evento</h1><p>DETALLES DE TU EVENTO CONTRATADO</p></header>
    <div className="card status-card"><div className="status-info"><span className="label">Estado actual</span><h2>{statusConfig.text}</h2></div><span className={statusConfig.badgeClass}>{statusConfig.badgeText}</span></div>
    <div className="card details-card"><h3>Detalles del Evento</h3><div className="grid-2-cols details-grid">
      <Detail icon={<Calendar size={18}/>} label="Fecha" value={formatDate(event.fecha_evento)} extra={event.hora_inicio}/>
      <Detail icon={<MapPin size={18}/>} label="Ciudad del Evento" value={event.ubicacion || "Por definir"}/>
      <Detail icon={<Users size={18}/>} label="Invitados" value={event.numero_personas ? `${event.numero_personas} personas` : "Por definir"}/>
      <Detail icon={<Clock size={18}/>} label="Horas de servicio" value={event.horas_servicio ? `${event.horas_servicio} horas` : "Por definir"}/>
    </div></div>
    <div className="grid-2-cols gap-md">
      <div className="card simple-card">
        <div className="icon-wrapper"><GlassWater size={20}/></div>
        <div>
          <span className="label">Paquete contratado</span>
          <strong className="font-serif">{event.paquete || "Por definir"}</strong>
        </div>
      </div>
      <div className="card simple-card">
        <div className="icon-wrapper"><Calendar size={20}/></div>
        <div>
          <span className="label">Tipo de Evento</span>
          <strong className="font-serif">{event.tipo_evento || "Por definir"}</strong>
        </div>
      </div>
    </div>
    <div className="card contact-card">
      <h3>Contacto Principal</h3>
      <div className="person-row">
        <div className="icon-wrapper"><User size={20}/></div>
        <div className="person-details">
          <h4>{[client?.nombre, client?.apellidos].filter(Boolean).join(" ") || "Por definir"}</h4>
          <p>{client?.correo || "Sin correo registrado"}</p>
          <p>{client?.telefono || "Sin teléfono registrado"}</p>
        </div>
      </div>
    </div>
    <div className="card advisor-card">
      <h3>Asesor BarFest Encargado de tu Evento</h3>
      <div className="person-row">
        <div className="avatar-placeholder advisor-avatar">
          {event.asesor_nombre ? event.asesor_nombre.charAt(0).toUpperCase() : "A"}
        </div>
        <div className="person-details">
          <h4 className="advisor-name">{event.asesor_nombre || "Por asignar"}</h4>
          {event.asesor_nombre && <p className="advisor-role">Asesor de Eventos</p>}
          {event.asesor_correo && <p>{event.asesor_correo}</p>}
          {event.asesor_telefono && <p>{event.asesor_telefono}</p>}
        </div>
      </div>
      <p className="advisor-footer">
        Tu asesor está disponible para cualquier duda sobre tu evento.
      </p>
    </div>
  </main>;
}

function Detail({ icon, label, value, extra }) { return <div className="detail-item"><div className="icon-wrapper">{icon}</div><div><span className="label">{label}</span><strong>{value}</strong>{extra && <small>{extra}</small>}</div></div>; }

