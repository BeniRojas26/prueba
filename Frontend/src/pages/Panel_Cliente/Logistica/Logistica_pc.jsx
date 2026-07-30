import React, { useState, useRef, useEffect } from 'react';
import '../Dashboard/Dashboard_pc.css';
import './Logistica_pc.css';
import { 
  Lock, 
  MapPin, 
  Clock, 
  User, 
  Building2, 
  AlertTriangle,
  Save
} from 'lucide-react';

export default function Logistica() {
  const topRef = useRef(null);

  // Load user info from localStorage
  const usuario = JSON.parse(localStorage.getItem("usuario")) || {
    nombre: "Juan",
    apellidos: "Perez",
    rol: "cliente"
  };

  // TODO:
  // El backend determinará automáticamente si el formulario
  // puede editarse según la fecha del evento.
  //
  // Si faltan 3 días o menos:
  // isLocked = true -> isEditable = false
  //
  // Si faltan más de 3 días:
  // isLocked = false -> isEditable = true
  //
  // El frontend únicamente recibirá este estado ya calculado (isLocked = true | false)
  // y mostrará el formulario editable o bloqueado sin calcular fechas en el cliente.
  const [isEditable, setIsEditable] = useState(true);

  // States for each form input
  const [direccion, setDireccion] = useState("Av. Las Palmas #234, Col. Jardines del Valle, Querétaro, Qro.");
  const [referencias, setReferencias] = useState("Frente al parque principal, portón negro con números dorados.");
  const [linkMaps, setLinkMaps] = useState("https://maps.app.goo.gl/AbCdEFGhiJKLMnOpq");
  
  // TODO:
  // En la integración con el backend, estos horarios (horaInicio y horaMontaje)
  // serán obtenidos directamente desde la API (GET /cliente/evento).
  const [horaInicio, setHoraInicio] = useState("05:00 p. m.");
  const [horaMontaje, setHoraMontaje] = useState("04:00 p. m.");

  // Helper para calcular la hora de montaje (1 hora antes de la hora de inicio)
  const calculateMontajeTime = (inicioStr) => {
    if (!inicioStr) return "";
    
    // Soporta formatos: "05:00 p. m.", "05:00 PM", "17:00", "5:00 pm"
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

    // Restar exactamente 1 hora
    hours = (hours - 1 + 24) % 24;

    // Re-formatear al formato original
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

  // Cálculo automático instantáneo en frontend
  useEffect(() => {
    const calculated = calculateMontajeTime(horaInicio);
    if (calculated) {
      setHoraMontaje(calculated);
    }
  }, [horaInicio]);

  // TODO:
  // En la integración con el backend, esta lista de horas disponibles (availableHours)
  // podrá obtenerse directamente desde la API (GET /api/configuracion/horas).
  const availableHours = [
    "12:00 a. m.",
    "01:00 a. m.",
    "02:00 a. m.",
    "03:00 a. m.",
    "04:00 a. m.",
    "05:00 a. m.",
    "06:00 a. m.",
    "07:00 a. m.",
    "08:00 a. m.",
    "09:00 a. m.",
    "10:00 a. m.",
    "11:00 a. m.",
    "12:00 p. m.",
    "01:00 p. m.",
    "02:00 p. m.",
    "03:00 p. m.",
    "04:00 p. m.",
    "05:00 p. m.",
    "06:00 p. m.",
    "07:00 p. m.",
    "08:00 p. m.",
    "09:00 p. m.",
    "10:00 p. m.",
    "11:00 p. m."
  ];
  
  const [contactoNombre, setContactoNombre] = useState("María García");
  const [contactoTelefono, setContactoTelefono] = useState("5512345678");
  
  // Access and floor states
  const [piso, setPiso] = useState("baja"); // "baja", "primero", "segundo"
  const [tieneElevador, setTieneElevador] = useState("si"); // "si", "no"
  const [tieneEstacionamiento, setTieneEstacionamiento] = useState("si"); // "si", "no"
  const [comentarios, setComentarios] = useState(
    "El acceso al salón es por la puerta lateral.\nEl elevador se encuentra al fondo del estacionamiento.\nFavor de ingresar por la entrada principal del recinto."
  );

  // Success and validation states
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");



  // Form submit handler with validation logic
  const handleSave = (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    // Validation rules
    if (!direccion.trim()) {
      setErrorMessage("La dirección exacta es requerida.");
      return;
    }
    if (!contactoNombre.trim()) {
      setErrorMessage("El nombre del contacto principal es requerido.");
      return;
    }
    // Check if phone has exactly 10 digits
    const cleanedPhone = contactoTelefono.replace(/\s+/g, '');
    if (!/^\d{10}$/.test(cleanedPhone)) {
      setErrorMessage("El teléfono debe contener exactamente 10 dígitos numéricos.");
      return;
    }

    // Success response simulation
    setSuccessMessage("¡Información logística guardada correctamente!");
    
    // Smooth scroll specifically targeting topRef header
    setTimeout(() => {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);

    setTimeout(() => {
      setSuccessMessage("");
    }, 4000);
  };

  // Check if warning banner should render dynamically
  const showManiobrasWarning = (piso === "segundo" && tieneElevador === "no");

  return (
    <>
        
        {/* Encabezado sin simulador de bloqueo temporal */}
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
        {successMessage && <div className="success-banner">{successMessage}</div>}
        {errorMessage && <div className="alert-banner">{errorMessage}</div>}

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
                disabled={!isEditable}
                placeholder="Dirección del jardín o salón"
              />
            </div>

            <div className="form-group">
              <label>Referencias</label>
              <textarea 
                rows="2" 
                value={referencias}
                onChange={(e) => setReferencias(e.target.value)}
                disabled={!isEditable}
                placeholder="Color de fachada, portón, entre qué calles se ubica"
              />
            </div>

            <div className="form-group">
              <label>Link de Ubicación (Google Maps)</label>
              <input 
                type="url" 
                value={linkMaps}
                onChange={(e) => setLinkMaps(e.target.value)}
                disabled={!isEditable}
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
                    disabled={!isEditable}
                    style={{ cursor: isEditable ? 'pointer' : 'default' }}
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
                    readOnly={true} /* Bloqueado para edición directa por el cliente */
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
                  disabled={!isEditable} 
                />
              </div>

              <div className="form-group">
                <label>Teléfono</label>
                <input 
                  type="text" 
                  value={contactoTelefono}
                  onChange={(e) => setContactoTelefono(e.target.value)}
                  disabled={!isEditable} 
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
                    disabled={!isEditable} 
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
                    disabled={!isEditable} 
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
                    disabled={!isEditable} 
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
                      disabled={!isEditable} 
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
                      disabled={!isEditable} 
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
                      disabled={!isEditable} 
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
                      disabled={!isEditable} 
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
                disabled={!isEditable} 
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

          {/* Botón Guardar Cambios (se oculta automáticamente al bloquearse) */}
          {isEditable && (
            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-save" 
                disabled={!isEditable}
              >
                <Save size={15} />
                <span>Guardar Cambios</span>
              </button>
            </div>
          )}

        </form>
    </>
  );
}