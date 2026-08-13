import { useState, useEffect } from "react";
import { X, Plus, Minus } from "lucide-react";

// =====================================================================
// MODAL: SOLICITAR MÁS CÓCTELES
// Permite al cliente solicitar una cantidad mayor de cócteles mediante
// el sistema de solicitudes de cambio existente.
// =====================================================================

export default function SolicitarMasCoctelesModal({
  isOpen,
  onClose,
  onConfirm,
  coctelesDisponibles,  // Array completo del catálogo ya cargado en Cocteles_pc.jsx
  cantidadActual,       // selectedList.length — cócteles actuales del evento
  loading,              // loadingSolicitudMas — para deshabilitar botón al enviar
}) {
  // cantidadSolicitada arranca en cantidadActual+1 (mínimo un cóctel más)
  const [cantidadSolicitada, setCantidadSolicitada] = useState(
    cantidadActual + 1
  );
  const [coctelesDeseados, setCoctelesDeseados] = useState([]);
  const [comentario, setComentario] = useState("");

  // Resetear estado interno cada vez que el modal se abre
  useEffect(() => {
    if (isOpen) {
      setCantidadSolicitada(cantidadActual + 1);
      setCoctelesDeseados([]);
      setComentario("");
    }
  }, [isOpen, cantidadActual]);

  if (!isOpen) return null;

  // cantidad_adicional = lo que el cliente quiere SUMAR a los actuales
  const cantidadAdicional = cantidadSolicitada - cantidadActual;

  const handleToggleCoctel = (id) => {
    setCoctelesDeseados((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    const seleccionados = coctelesDisponibles.filter((c) =>
      coctelesDeseados.includes(c.id)
    );
    onConfirm({
      cantidadAdicional,
      cantidadSolicitada,
      coctelesDeseados: seleccionados,
      comentario: comentario.trim(),
    });
  };

  return (
    <div className="smc-overlay" onClick={onClose}>
      <style>{`
        /* =====================================================
           MODAL: SOLICITAR MÁS CÓCTELES
           Scope: prefijo smc- (solicitar-mas-cocteles)
        ===================================================== */

        .smc-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1200;
          animation: smc-fadeIn 200ms ease-out;
          padding: 16px;
          box-sizing: border-box;
        }

        @keyframes smc-fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        @keyframes smc-scaleUp {
          from { opacity: 0; transform: scale(0.94); }
          to   { opacity: 1; transform: scale(1); }
        }

        .smc-modal {
          background-color: #FFFFFF;
          border: 1px solid #E2D7C7;
          border-radius: 18px;
          width: 100%;
          max-width: 520px;
          max-height: 88vh;
          display: flex;
          flex-direction: column;
          box-shadow: 0 16px 50px rgba(0, 0, 0, 0.16);
          animation: smc-scaleUp 260ms cubic-bezier(0.25, 1, 0.5, 1);
          overflow: hidden;
        }

        /* HEADER */
        .smc-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 24px 16px;
          border-bottom: 1px solid #F0E6D8;
        }

        .smc-header-text {
          flex: 1;
        }

        .smc-header-text h2 {
          font-family: 'Georgia', serif;
          font-size: 18px;
          font-weight: normal;
          color: #222222;
          margin: 0 0 2px;
        }

        .smc-header-text p {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          color: #888888;
          margin: 0;
          letter-spacing: 0.3px;
        }

        .smc-close-btn {
          background: none;
          border: none;
          color: #888888;
          cursor: pointer;
          padding: 6px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 150ms, color 150ms;
          flex-shrink: 0;
        }

        .smc-close-btn:hover {
          background-color: #FAF6F0;
          color: #222222;
        }

        /* BODY */
        .smc-body {
          flex: 1;
          overflow-y: auto;
          padding: 20px 24px;
          display: flex;
          flex-direction: column;
          gap: 22px;
          scrollbar-width: thin;
          scrollbar-color: #E2D7C7 transparent;
        }

        /* ACTUAL INFO PILL */
        .smc-actual-pill {
          background-color: #FAF8F5;
          border: 1px solid #E2D7C7;
          border-radius: 10px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .smc-actual-pill span {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          color: #555555;
        }

        .smc-actual-pill strong {
          font-size: 20px;
          font-weight: 800;
          color: #C19A82;
          font-family: system-ui, -apple-system, sans-serif;
        }

        /* CAMPO */
        .smc-campo {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .smc-campo-label {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: #333333;
          text-transform: uppercase;
          letter-spacing: 0.7px;
        }

        .smc-opcional {
          font-weight: 400;
          color: #AAAAAA;
          text-transform: none;
          letter-spacing: 0;
          font-size: 11px;
        }

        /* CONTROL CANTIDAD */
        .smc-cantidad-control {
          display: flex;
          align-items: center;
          gap: 0;
          background-color: #FAF8F5;
          border: 1px solid #E2D7C7;
          border-radius: 12px;
          width: fit-content;
          overflow: hidden;
        }

        .smc-cantidad-btn {
          background: none;
          border: none;
          width: 44px;
          height: 44px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #C19A82;
          transition: background-color 150ms, color 150ms;
          flex-shrink: 0;
        }

        .smc-cantidad-btn:hover:not(:disabled) {
          background-color: #F0E6D8;
          color: #8B6347;
        }

        .smc-cantidad-btn:disabled {
          color: #DDDDDD;
          cursor: default;
        }

        .smc-cantidad-valor {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #222222;
          min-width: 52px;
          text-align: center;
          border-left: 1px solid #E2D7C7;
          border-right: 1px solid #E2D7C7;
          padding: 0 8px;
          line-height: 44px;
        }

        .smc-total-preview {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12.5px;
          color: #777777;
          margin: 0;
        }

        .smc-total-preview strong {
          color: #C19A82;
          font-weight: 700;
        }

        /* CHIPS DE CÓCTELES */
        .smc-cocteles-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          max-height: 180px;
          overflow-y: auto;
          padding: 2px 0;
          scrollbar-width: thin;
          scrollbar-color: #E2D7C7 transparent;
        }

        .smc-coctel-chip {
          padding: 7px 13px;
          border-radius: 20px;
          border: 1px solid #E2D7C7;
          background-color: #FAFAFA;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          color: #555555;
          cursor: pointer;
          transition: all 160ms;
          display: flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
        }

        .smc-coctel-chip:hover {
          border-color: #C19A82;
          background-color: #FAF6F0;
          color: #222222;
        }

        .smc-coctel-chip.selected {
          border-color: #C19A82;
          background-color: #C19A82;
          color: #FFFFFF;
          font-weight: 600;
        }

        .smc-chip-check {
          font-size: 10px;
          font-weight: bold;
        }

        .smc-seleccionados-meta {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 11.5px;
          color: #C19A82;
          margin: 0;
          font-weight: 600;
        }

        /* TEXTAREA */
        .smc-textarea {
          width: 100%;
          border: 1px solid #E2D7C7;
          border-radius: 10px;
          padding: 11px 14px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          color: #333333;
          background-color: #FAFAFA;
          resize: vertical;
          box-sizing: border-box;
          transition: border-color 150ms;
          outline: none;
          min-height: 80px;
        }

        .smc-textarea:focus {
          border-color: #C19A82;
          background-color: #FFFFFF;
        }

        .smc-textarea-counter {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 11px;
          color: #AAAAAA;
          align-self: flex-end;
          margin-top: -4px;
        }

        /* FOOTER */
        .smc-footer {
          display: flex;
          gap: 12px;
          padding: 16px 24px 20px;
          border-top: 1px solid #F0E6D8;
        }

        .smc-btn-cancelar {
          flex: 1;
          padding: 11px 20px;
          border-radius: 20px;
          border: 1px solid #E2D7C7;
          background-color: #FFFFFF;
          color: #666666;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 160ms;
        }

        .smc-btn-cancelar:hover:not(:disabled) {
          background-color: #FAF6F0;
          color: #222222;
        }

        .smc-btn-cancelar:disabled {
          opacity: 0.5;
          cursor: default;
        }

        .smc-btn-enviar {
          flex: 2;
          padding: 11px 20px;
          border-radius: 20px;
          border: none;
          background-color: #C19A82;
          color: #FFFFFF;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: all 160ms;
          letter-spacing: 0.3px;
        }

        .smc-btn-enviar:hover:not(:disabled) {
          background-color: #B28B73;
        }

        .smc-btn-enviar:disabled {
          opacity: 0.55;
          cursor: default;
        }
      `}</style>

      {/* Panel del modal — stopPropagation para no cerrar al hacer click dentro */}
      <div className="smc-modal" onClick={(e) => e.stopPropagation()}>

        {/* ===== HEADER ===== */}
        <div className="smc-header">
          <div className="smc-header-text">
            <h2>Solicitar cócteles adicionales</h2>
            <p>Tu asesor revisará la solicitud y actualizará la cantidad permitida en tu evento.</p>
          </div>
          <button className="smc-close-btn" onClick={onClose} disabled={loading}>
            <X size={16} />
          </button>
        </div>

        {/* ===== BODY ===== */}
        <div className="smc-body">

          {/* Cócteles actuales */}
          <div className="smc-actual-pill">
            <span>Cócteles actuales en tu evento</span>
            <strong>{cantidadActual}</strong>
          </div>

          {/* Campo: cantidad total deseada */}
          <div className="smc-campo">
            <label className="smc-campo-label">
              ¿Cuántos cócteles deseas tener?
            </label>
            <div className="smc-cantidad-control">
              <button
                className="smc-cantidad-btn"
                onClick={() =>
                  setCantidadSolicitada((v) => Math.max(cantidadActual + 1, v - 1))
                }
                disabled={cantidadSolicitada <= cantidadActual + 1}
                type="button"
              >
                <Minus size={16} />
              </button>

              <span className="smc-cantidad-valor">{cantidadSolicitada}</span>

              <button
                className="smc-cantidad-btn"
                onClick={() => setCantidadSolicitada((v) => v + 1)}
                type="button"
              >
                <Plus size={16} />
              </button>
            </div>

            <p className="smc-total-preview">
              Estarías solicitando{" "}
              <strong>{cantidadAdicional} cóctel{cantidadAdicional !== 1 ? "es" : ""} adicional{cantidadAdicional !== 1 ? "es" : ""}.</strong>
            </p>
          </div>

          {/* Campo: cócteles adicionales deseados (opcional) */}
          <div className="smc-campo">
            <label className="smc-campo-label">
              ¿Qué cócteles adicionales deseas agregar?{" "}
              <span className="smc-opcional">(opcional)</span>
            </label>

            <div className="smc-cocteles-grid">
              {coctelesDisponibles.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`smc-coctel-chip${
                    coctelesDeseados.includes(c.id) ? " selected" : ""
                  }`}
                  onClick={() => handleToggleCoctel(c.id)}
                >
                  {coctelesDeseados.includes(c.id) && (
                    <span className="smc-chip-check">✓</span>
                  )}
                  {c.nombre}
                </button>
              ))}
            </div>

            {coctelesDeseados.length > 0 && (
              <p className="smc-seleccionados-meta">
                {coctelesDeseados.length} cóctel
                {coctelesDeseados.length !== 1 ? "es" : ""} indicado
                {coctelesDeseados.length !== 1 ? "s" : ""}
              </p>
            )}
          </div>

          {/* Campo: comentario (opcional) */}
          <div className="smc-campo">
            <label className="smc-campo-label">
              Comentario o nota{" "}
              <span className="smc-opcional">(opcional)</span>
            </label>
            <textarea
              className="smc-textarea"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Ej: Prefiero cócteles tropicales o sin alcohol…"
              rows={3}
              maxLength={500}
            />
            <span className="smc-textarea-counter">
              {comentario.length}/500
            </span>
          </div>

        </div>

        {/* ===== FOOTER ===== */}
        <div className="smc-footer">
          <button
            className="smc-btn-cancelar"
            onClick={onClose}
            disabled={loading}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="smc-btn-enviar"
            onClick={handleSubmit}
            disabled={loading}
            type="button"
          >
            {loading
              ? "Enviando…"
              : `Solicitar ${cantidadSolicitada} cócteles en total`}
          </button>
        </div>

      </div>
    </div>
  );
}
