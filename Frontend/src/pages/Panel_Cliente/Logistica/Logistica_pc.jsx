import { useState, useRef, useEffect } from 'react';
import '../Dashboard/Dashboard_pc.css';
import './Logistica_pc.css';
import { 
  Lock, 
  MapPin, 
  Clock, 
  User, 
  Building2, 
  AlertTriangle,
  Save,
  Loader2
} from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { useLogistica } from './hooks/useLogistica';

export default function Logistica() {
  const topRef = useRef(null);

  // 1. Obtener el evento seleccionado activo del Dashboard
  const { dashboardData, dashboardLoading } = useOutletContext();
  const id_evento = dashboardData?.eventoSeleccionado?.id_evento || null;

  // 2. Obtener hook del backend de logística
  const {
    logistica,
    loading: logisticaLoading,
    saving,
    error: hookError,
    success: hookSuccess,
    isEditable,
    save,
    setSuccess,
    setError
  } = useLogistica(id_evento);

  // States for each form input (initialized empty, populated via API)
  const [direccion, setDireccion] = useState("");
  const [referencias, setReferencias] = useState("");
  const [linkMaps, setLinkMaps] = useState("");
  const [horaInicio, setHoraInicio] = useState("05:00 p. m.");
  const [horaMontaje, setHoraMontaje] = useState("04:00 p. m.");
  const [contactoNombre, setContactoNombre] = useState("");
  const [contactoTelefono, setContactoTelefono] = useState("");
  const [piso, setPiso] = useState("baja"); // "baja", "primero", "segundo"
  const [tieneElevador, setTieneElevador] = useState("no_aplica"); // "si", "no", "no_aplica"
  const [tieneEstacionamiento, setTieneEstacionamiento] = useState("si"); // "si", "no"
  const [comentarios, setComentarios] = useState("");

  const [localError, setLocalError] = useState("");

  // Sync form states with loaded logistics record from backend
  useEffect(() => {
    if (logistica) {
      setDireccion(logistica.direccion_exacta || "");
      setReferencias(logistica.referencias || "");
      setLinkMaps(logistica.link_maps || "");
      setHoraInicio(logistica.hora_inicio || "05:00 p. m.");
      setHoraMontaje(logistica.hora_montaje || "04:00 p. m.");
      setContactoNombre(logistica.contacto_nombre || "");
      setContactoTelefono(logistica.contacto_telefono || "");
      setPiso(logistica.piso || "baja");
      setTieneElevador(logistica.tiene_elevador || "no_aplica");
      setTieneEstacionamiento(logistica.tiene_estacionamiento || "si");
      setComentarios(logistica.comentarios || "");
    }
  }, [logistica]);

  // Helper para calcular la hora de montaje (1 hora antes de la hora de inicio)
  const calculateMontajeTime = (inicioStr) => {
    if (!inicioStr) return "";
    
    const match = inicioStr.trim().match(/^(\d{1,2}):(\d{2})(?:\s*([apAP])(?:\.?\s*[mM]\.?)?)?$/);
    if (!match) return "";
    
    let hours = parseInt(match[1], 10);
    const minutes = match[2];
    const is12Hour = !!match[3];
    const meridiem = match[3] ? match[3].toLowerCase() : "";

    if (is12Hour) {
      if (meridiem === 'p' && hours < 12) {
        hours += 12;
      } else if (meridiem === 'a' && hours === 12) {
        hours = 0;
      }
    }

    hours = (hours - 1 + 24) % 24;

    if (is12Hour) {
      let displayHours = hours % 12;
      if (displayHours === 0) displayHours = 12;
      const formattedHours = String(displayHours).padStart(2, '0');
      const suffix = hours >= 12 ? "p. m." : "a. m.";
      
      const hasDots = inicioStr.includes('.');
      const isUpper = inicioStr.toUpperCase() === inicioStr;
      
      let formattedSuffix = suffix;
      if (!hasDots) {
        formattedSuffix = hours >= 12 ? "PM" : "AM";
      } else if (isUpper) {
        formattedSuffix = hours >= 12 ? "P. M." : "A. M.";
      }
      
      return `${formattedHours}:${minutes} ${formattedSuffix}`;
    } else {
      const formattedHours = String(hours).padStart(2, '0');
      return `${formattedHours}:${minutes}`;
    }
  };

  useEffect(() => {
    const calculated = calculateMontajeTime(horaInicio);
    if (calculated) {
      setHoraMontaje(calculated);
    }
  }, [horaInicio]);

  const availableHours = [
    "12:00 a. m.", "01:00 a. m.", "02:00 a. m.", "03:00 a. m.", "04:00 a. m.", "05:00 a. m.",
    "06:00 a. m.", "07:00 a. m.", "08:00 a. m.", "09:00 a. m.", "10:00 a. m.", "11:00 a. m.",
    "12:00 p. m.", "01:00 p. m.", "02:00 p. m.", "03:00 p. m.", "04:00 p. m.", "05:00 p. m.",
    "06:00 p. m.", "07:00 p. m.", "08:00 p. m.", "09:00 p. m.", "10:00 p. m.", "11:00 p. m."
  ];

  const handleSave = async (e) => {
    e.preventDefault();
    setLocalError("");
    setError(null);
    setSuccess(null);

    // Validation rules
    if (!direccion.trim()) {
      setLocalError("La dirección exacta es requerida.");
      return;
    }
    if (!contactoNombre.trim()) {
      setLocalError("El nombre del contacto principal es requerido.");
      return;
    }
    const cleanedPhone = contactoTelefono.replace(/\s+/g, '');
    if (!/^\d{10}$/.test(cleanedPhone)) {
      setLocalError("El teléfono debe contener exactamente 10 dígitos numéricos.");
      return;
    }

    const payload = {
      direccion_exacta: direccion,
      referencias,
      link_maps: linkMaps,
      hora_inicio: horaInicio,
      hora_montaje: horaMontaje,
      contacto_nombre: contactoNombre,
      contacto_telefono: cleanedPhone,
      piso,
      tiene_elevador: tieneElevador,
      tiene_estacionamiento: tieneEstacionamiento,
      comentarios
    };

    const isSuccess = await save(payload);
    if (isSuccess) {
      setTimeout(() => {
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    }
  };

  const showManiobrasWarning = (piso === "segundo" && tieneElevador === "no");
  const displayError = localError || hookError;

  if (dashboardLoading || logisticaLoading) {
    return (
      <div className="dashboard-page-container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: 16 }}>
        <Loader2 className="spinner" size={40} color="#C19A82" style={{ animation: 'spin 1s linear infinite' }} />
        <span style={{ fontSize: 14, color: '#8c6a48', fontWeight: 500 }}>Cargando información logística...</span>
      </div>
    );
  }

  if (!id_evento) {
    return (
      <div className="dashboard-page-container" style={{ padding: '64px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <h2 style={{ fontFamily: 'Georgia, serif', color: '#6E5136', fontSize: '24px', fontWeight: 600 }}>Aún no tienes un evento asignado.</h2>
        <p style={{ color: '#8c6a48', fontSize: 15, maxWidth: 500, lineHeight: 1.5 }}>
          Cuando tu cotización sea aprobada podrás completar la información logística de tu evento.
        </p>
      </div>
    );
  }

  return (
    <>
        <header ref={topRef} className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Información Logística</h1>
            <p>DETALLES DE ENTRADA PARA EL DÍA DEL EVENTO</p>
          </div>
        </header>

        {/* Alerta de bloqueo */}
        {!isEditable && (
          <div className="alert-banner">
            <Lock size={18} className="alert-icon" />
            <p>
              Las modificaciones han sido bloqueadas. Si necesitas editar la información, por favor contacta a tu asesor.
            </p>
          </div>
        )}

        {/* Alertas de Éxito / Error */}
        {hookSuccess && <div className="success-banner">{hookSuccess}</div>}
        {displayError && <div className="alert-banner">{displayError}</div>}

        <form onSubmit={handleSave} className="logistica-form">
          
          {/* SECCIÓN 1: Dirección del Evento */}
          <div className="card form-card">
            <div className="card-header">
              <MapPin size={20} />
              <h2>Dirección del Evento</h2>
            </div>

            <div className="form-group">
              <label>Dirección Exacta</label>
              <input 
                type="text" 
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                disabled={!isEditable || saving}
                placeholder="Dirección del jardín o salón"
              />
            </div>

            <div className="form-group">
              <label>Referencias</label>
              <textarea 
                rows="2" 
                value={referencias}
                onChange={(e) => setReferencias(e.target.value)}
                disabled={!isEditable || saving}
                placeholder="Color de fachada, portón, entre qué calles se ubica"
              />
            </div>

            <div className="form-group">
              <label>Link de Ubicación (Google Maps)</label>
              <input 
                type="url" 
                value={linkMaps}
                onChange={(e) => setLinkMaps(e.target.value)}
                disabled={!isEditable || saving}
                placeholder="https://maps.app.goo.gl/..."
              />
              <small className="help-text">
                Comparte el enlace de Google Maps o la ubicación exacta para facilitar la llegada de nuestro equipo.
              </small>
            </div>
          </div>

          {/* SECCIÓN 2: Horario de Acceso */}
          <div className="card form-card">
            <div className="card-header">
              <Clock size={20} />
              <h2>Horario de Acceso</h2>
            </div>

            <div className="grid-2-cols logistica-form-grid-aligned">
              <div className="form-group">
                <label>Hora de Inicio del Evento</label>
                <div className="input-with-icon">
                  <select
                    value={horaInicio}
                    onChange={(e) => setHoraInicio(e.target.value)}
                    disabled={!isEditable || saving}
                    style={{ cursor: isEditable && !saving ? 'pointer' : 'default' }}
                  >
                    {availableHours.map((hour) => (
                      <option key={hour} value={hour}>
                        {hour}
                      </option>
                    ))}
                  </select>
                  <Clock size={16} className="field-icon" />
                </div>
                <small className="help-text">Indica la hora en la que comenzará tu evento.</small>
              </div>

              <div className="form-group">
                <label>Hora para Montaje del Equipo</label>
                <div className="input-with-icon">
                  <input 
                    type="text" 
                    value={horaMontaje}
                    readOnly={true}
                  />
                  <Clock size={16} className="field-icon" />
                </div>
                <small className="help-text">Llegamos una hora antes a montar tu evento.</small>
              </div>
            </div>
          </div>

          {/* SECCIÓN 3: Contacto Principal */}
          <div className="card form-card">
            <div className="card-header">
              <User size={20} />
              <h2>Contacto Principal</h2>
            </div>

            <div className="grid-2-cols">
              <div className="form-group">
                <label>Nombre</label>
                <input 
                  type="text" 
                  value={contactoNombre}
                  onChange={(e) => setContactoNombre(e.target.value)}
                  disabled={!isEditable || saving} 
                />
              </div>

              <div className="form-group">
                <label>Teléfono</label>
                <input 
                  type="text" 
                  value={contactoTelefono}
                  onChange={(e) => setContactoTelefono(e.target.value)}
                  disabled={!isEditable || saving} 
                  maxLength={10}
                />
              </div>
            </div>

            <small className="help-text mt-2">
              Esta persona será contactada el día del evento para coordinar el acceso.
            </small>
          </div>

          {/* SECCIÓN 4: Accesos y Logística del Lugar */}
          <div className="card form-card">
            <div className="card-header">
              <Building2 size={20} />
              <h2>Accesos y Logística del Lugar</h2>
            </div>

            {/* Pregunta Radio 1: Piso */}
            <div className="form-group">
              <label className="question-label">¿En qué piso se realizará el evento?</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input 
                    type="radio" 
                    name="piso" 
                    value="baja"
                    checked={piso === "baja"}
                    onChange={() => setPiso("baja")}
                    disabled={!isEditable || saving} 
                  />
                  <span>Planta baja</span>
                </label>
                <label className="radio-option">
                  <input 
                    type="radio" 
                    name="piso" 
                    value="primero"
                    checked={piso === "primero"}
                    onChange={() => setPiso("primero")}
                    disabled={!isEditable || saving} 
                  />
                  <span>Primer piso</span>
                </label>
                <label className="radio-option">
                  <input 
                    type="radio" 
                    name="piso" 
                    value="segundo"
                    checked={piso === "segundo"}
                    onChange={() => setPiso("segundo")}
                    disabled={!isEditable || saving} 
                  />
                  <span>Segundo piso o superior</span>
                </label>
              </div>
            </div>

            {/* Preguntas Radio en 2 Columnas */}
            <div className="grid-2-cols">
              {/* Elevador */}
              <div className="form-group">
                <label className="question-label">¿Cuenta con elevador?</label>
                <div className="radio-group">
                  <label className="radio-option">
                    <input 
                      type="radio" 
                      name="elevador" 
                      value="si"
                      checked={tieneElevador === "si"}
                      onChange={() => setTieneElevador("si")}
                      disabled={!isEditable || saving} 
                    />
                    <span>Sí</span>
                  </label>
                  <label className="radio-option">
                    <input 
                      type="radio" 
                      name="elevador" 
                      value="no"
                      checked={tieneElevador === "no"}
                      onChange={() => setTieneElevador("no")}
                      disabled={!isEditable || saving} 
                    />
                    <span>No</span>
                  </label>
                </div>
              </div>

              {/* Estacionamiento */}
              <div className="form-group">
                <label className="question-label">¿Cuenta con estacionamiento disponible?</label>
                <div className="radio-group">
                  <label className="radio-option">
                    <input 
                      type="radio" 
                      name="estacionamiento" 
                      value="si"
                      checked={tieneEstacionamiento === "si"}
                      onChange={() => setTieneEstacionamiento("si")}
                      disabled={!isEditable || saving} 
                    />
                    <span>Sí</span>
                  </label>
                  <label className="radio-option">
                    <input 
                      type="radio" 
                      name="estacionamiento" 
                      value="no"
                      checked={tieneEstacionamiento === "no"}
                      onChange={() => setTieneEstacionamiento("no")}
                      disabled={!isEditable || saving} 
                    />
                    <span>No</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Comentarios Adicionales */}
            <div className="form-group">
              <label>Comentarios Adicionales</label>
              <textarea 
                rows="3" 
                value={comentarios}
                onChange={(e) => setComentarios(e.target.value)}
                disabled={!isEditable || saving} 
              />
            </div>

            {/* Nota de Aviso Importante Dinámica */}
            {showManiobrasWarning && (
              <div className="warning-box">
                <AlertTriangle size={20} className="warning-icon" />
                <div>
                  <strong>Aviso importante</strong>
                  <p>
                    En caso de que el evento se realice en un segundo piso o superior y no se cuente con elevador o estacionamiento cercano para carga y descarga, será necesario gestionar previamente las maniobras de acceso con tu asesor.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Botón Guardar Cambios */}
          {isEditable && (
            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-save" 
                disabled={!isEditable || saving}
              >
                {saving ? (
                  <Loader2 className="spinner" size={15} style={{ animation: 'spin 1s linear infinite', marginRight: 6 }} />
                ) : (
                  <Save size={15} style={{ marginRight: 6 }} />
                )}
                <span>{saving ? "Guardando..." : "Guardar Cambios"}</span>
              </button>
            </div>
          )}

        </form>
    </>
  );
}
