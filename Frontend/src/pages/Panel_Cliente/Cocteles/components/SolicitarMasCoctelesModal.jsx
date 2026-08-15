import { useState, useEffect } from "react";
import { X, Plus, Minus } from "lucide-react";

// =====================================================================
// MODAL: SOLICITAR MÁS CÓCTELES
// El cliente indica CUÁNTOS cócteles adicionales desea aumentar.
// No selecciona cócteles específicos — eso lo gestiona el admin.
// Compatible con el handler handleSolicitarMasCocteles en Cocteles_pc.jsx.
// =====================================================================

export default function SolicitarMasCoctelesModal({
  isOpen,
  onClose,
  onConfirm,
  loading,         // loadingSolicitudMas — para deshabilitar botón al enviar
  // cantidadActual y coctelesDisponibles ya no se usan en la lógica de este modal
}) {
  // El selector muestra CUÁNTOS cócteles adicionales quiere el cliente.
  // Mínimo: 1. No hay máximo fijo (lo configura el admin al aprobar).
  const [cantidadAdicional, setCantidadAdicional] = useState(1);
  const cantidadBase = 4;

  // Resetear al abrir el modal
  useEffect(() => {
    if (isOpen) {
      setCantidadAdicional(1);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Cantidad total resultante: se pasa al handler para el payload
  const cantidadSolicitada = cantidadBase + cantidadAdicional;

  const handleSubmit = () => {
    onConfirm({
      cantidadAdicional,
      cantidadSolicitada,
      coctelesDeseados: [],  // sin selección específica — lo gestiona el admin
      comentario: "",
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
          max-width: 460px;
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
          line-height: 1.5;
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
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        /* PILL DE CANTIDAD BASE */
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
          font-size: 22px;
          font-weight: 800;
          color: #C19A82;
          font-family: system-ui, -apple-system, sans-serif;
        }

        /* CAMPO */
        .smc-campo {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .smc-campo-label {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: #333333;
          text-transform: uppercase;
          letter-spacing: 0.7px;
        }

        /* CONTROL DE CANTIDAD */
        .smc-cantidad-control {
          display: flex;
          align-items: center;
          background-color: #FAF8F5;
          border: 1px solid #E2D7C7;
          border-radius: 12px;
          width: fit-content;
          overflow: hidden;
        }

        .smc-cantidad-btn {
          background: none;
          border: none;
          width: 48px;
          height: 48px;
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
          font-size: 24px;
          font-weight: 800;
          color: #222222;
          min-width: 60px;
          text-align: center;
          border-left: 1px solid #E2D7C7;
          border-right: 1px solid #E2D7C7;
          padding: 0 8px;
          line-height: 48px;
        }

        /* RESUMEN */
        .smc-resumen {
          background-color: #FAF6F0;
          border: 1px solid #EFE0D0;
          border-radius: 10px;
          padding: 12px 16px;
        }

        .smc-resumen p {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13px;
          color: #666666;
          margin: 0 0 6px;
          line-height: 1.5;
        }

        .smc-resumen p:last-child {
          margin: 0;
        }

        .smc-resumen strong {
          color: #C19A82;
          font-weight: 700;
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

      {/* Panel — stopPropagation para no cerrar al hacer click dentro */}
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
            <span>Cócteles incluidos en tu paquete</span>
            <strong>{cantidadBase}</strong>
          </div>

          {/* Selector: cantidad ADICIONAL */}
          <div className="smc-campo">
            <label className="smc-campo-label">
              ¿CUÁNTOS CÓCTELES ADICIONALES DESEAS?
            </label>
            <div className="smc-cantidad-control">
              <button
                className="smc-cantidad-btn"
                onClick={() => setCantidadAdicional((v) => Math.max(1, v - 1))}
                disabled={cantidadAdicional <= 1}
                type="button"
              >
                <Minus size={16} />
              </button>

              <span className="smc-cantidad-valor">{cantidadAdicional}</span>

              <button
                className="smc-cantidad-btn"
                onClick={() => setCantidadAdicional((v) => v + 1)}
                type="button"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Resumen del cambio */}
          <div className="smc-resumen">
            <p>
              Estarías solicitando{" "}
              <strong>
                {cantidadAdicional} cóctel{cantidadAdicional !== 1 ? "es" : ""} adicional{cantidadAdicional !== 1 ? "es" : ""}.
              </strong>
            </p>
            <p>
              Resultado esperado: <strong>{cantidadBase} + {cantidadAdicional} = {cantidadSolicitada} cócteles</strong>
            </p>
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
              : `Solicitar ${cantidadAdicional} cócteles adicionales`}
          </button>
        </div>

      </div>
    </div>
  );
}
