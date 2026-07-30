import React from 'react';
import { DollarSign, CheckCircle2, AlertCircle } from 'lucide-react';
import './Pagos_pc.css';

export default function PagosClient() {
  
  // TODO: Obtener información de pagos desde GET /pagos/mi-evento
  const pagosMock = {
    totalEvento: 98500,
    pagado: 49250,
    pendiente: 49250,
    porcentaje: 50,
    historial: [
      {
        id: 1,
        concepto: "Anticipo (50%)",
        estado: "PAGADO",
        fecha: "15 de Diciembre, 2024",
        referencia: "REF-008122",
        metodo: "Tarjeta de Crédito (Visa)",
        monto: 49250
      },
      {
        id: 2,
        concepto: "Liquidación (50%)",
        estado: "PENDIENTE",
        fecha: "10 de Marzo, 2025",
        referencia: "REF-009488",
        metodo: "Por definir",
        monto: 49250
      }
    ],
    pagos: {
      anticipo: {
        pagado: true,
        monto: 49250,
        descripcion: "50% del total contratado para confirmar la fecha del evento.",
        nota: "Pago acreditado exitosamente."
      },
      liquidacion: {
        pagado: false,
        monto: 49250,
        descripcion: "50% restante a liquidar antes de la fecha del evento.",
        nota: "Plazo límite: 10 días antes del evento."
      }
    }
  };

  const formatMoney = (val) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0
    }).format(val);
  };

  return (
    <>
      {/* 1. Encabezado */}
      <header className="page-header">
        <h1>Pagos</h1>
        <p>ESTADO DE PAGOS</p>
      </header>

      {/* 2. Primera tarjeta: Estado de Pagos */}
      <div className="card status-pago-card">
        <div className="status-grid">
          <div className="status-block">
            <div className="block-icon-wrapper total">
              <DollarSign size={20} />
            </div>
            <div className="block-info">
              <span className="block-title">Total del evento</span>
              <span className="block-amount">{formatMoney(pagosMock.totalEvento)}</span>
            </div>
          </div>

          <div className="status-block">
            <div className="block-icon-wrapper pagado">
              <CheckCircle2 size={20} />
            </div>
            <div className="block-info">
              <span className="block-title">Total pagado</span>
              <span className="block-amount pagado-text">{formatMoney(pagosMock.pagado)}</span>
            </div>
          </div>

          <div className="status-block">
            <div className="block-icon-wrapper pendiente">
              <AlertCircle size={20} />
            </div>
            <div className="block-info">
              <span className="block-title">Total pendiente</span>
              <span className="block-amount pendiente-text">{formatMoney(pagosMock.pendiente)}</span>
            </div>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="progress-section">
          <div className="progress-label">
            <span>Progreso de pago</span>
            <span>{pagosMock.porcentaje}%</span>
          </div>
          <div className="progress-bar-bg">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${pagosMock.porcentaje}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* 3. Segunda tarjeta: Historial de Pagos */}
      <div className="card-section-header">
        <h2>Historial de Pagos</h2>
      </div>

      <div className="historial-container">
        {/* Movimiento 1 */}
        <div className="card movement-card">
          <div className="movement-left">
            <div className="movement-header-row">
              <span className="movement-concept">{pagosMock.historial[0].concepto}</span>
              <span className="badge paid">{pagosMock.historial[0].estado}</span>
            </div>
            <div className="movement-details">
              <div className="detail-item">
                <span className="detail-label">Fecha:</span>
                <span className="detail-val">{pagosMock.historial[0].fecha}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Referencia:</span>
                <span className="detail-val">{pagosMock.historial[0].referencia}</span>
              </div>
            </div>
          </div>
          <div className="movement-right">
            <span className="movement-amount-label">Monto</span>
            <span className="movement-amount-val">{formatMoney(pagosMock.historial[0].monto)}</span>
            <div className="movement-payment-method">
              <span className="detail-label">Método:</span>
              <span className="detail-val">{pagosMock.historial[0].metodo}</span>
            </div>
          </div>
        </div>

        {/* Movimiento 2 */}
        <div className="card movement-card">
          <div className="movement-left">
            <div className="movement-header-row">
              <span className="movement-concept">{pagosMock.historial[1].concepto}</span>
              <span className="badge pending">{pagosMock.historial[1].estado}</span>
            </div>
            <div className="movement-details">
              <div className="detail-item">
                <span className="detail-label">Fecha:</span>
                <span className="detail-val">{pagosMock.historial[1].fecha}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Referencia:</span>
                <span className="detail-val">{pagosMock.historial[1].referencia}</span>
              </div>
            </div>
          </div>
          <div className="movement-right">
            <span className="movement-amount-label">Monto</span>
            <span className="movement-amount-val">{formatMoney(pagosMock.historial[1].monto)}</span>
            <div className="movement-payment-method">
              <span className="detail-label">Método:</span>
              <span className="detail-val">{pagosMock.historial[1].metodo}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Tercera sección: Acciones de Pago */}
      <div className="card-section-header">
        <h2>Acciones de Pago</h2>
      </div>

      <div className="acciones-pago-grid">
        
        {/* Tarjeta Izquierda: Anticipo */}
        <div className="card action-pago-card">
          {/* Elemento 1: Título */}
          <h3>Paga tu anticipo</h3>
          
          {/* Elemento 2: Descripción */}
          <p className="action-desc">{pagosMock.pagos.anticipo.descripcion}</p>
          
          {/* Elemento 3: Monto */}
          <span className="action-monto">{formatMoney(pagosMock.pagos.anticipo.monto)}</span>
          
          {/* Elemento 4: Subtexto */}
          <span className="action-subtext">Pago 100% seguro y acreditado al instante</span>
          
          {/* Elemento 5: Imagen Mercado Pago (Div para reservar espacio sin imagen rota) */}
          {/* TODO: Reemplazar por la imagen oficial del diseño. */}
          <div className="mercadopago-card-img-placeholder"></div>
          
          {/* Elemento 6: Mensaje de seguridad */}
          <span className="footer-status-msg success-msg">{pagosMock.pagos.anticipo.nota}</span>
          
          {/* Elemento 7: Botón */}
          {/* TODO: Integrar botón con link de Mercado Pago */}
          <button className="btn-pago btn-mp" disabled={pagosMock.pagos.anticipo.pagado}>
            {pagosMock.pagos.anticipo.pagado ? "PAGADO" : `PAGAR ${formatMoney(pagosMock.pagos.anticipo.monto)}`}
          </button>

          {/* Elemento 8: Logo Mercado Pago */}
          <div className="mercadopago-logo-footer">
            <span className="mp-footer-text">mercado <span className="light">pago</span></span>
          </div>
        </div>

        {/* Tarjeta Derecha: Liquidación */}
        <div className="card action-pago-card">
          {/* Elemento 1: Título */}
          <h3>Liquida tu evento</h3>
          
          {/* Elemento 2: Descripción */}
          <p className="action-desc">{pagosMock.pagos.liquidacion.descripcion}</p>
          
          {/* Elemento 3: Monto */}
          <span className="action-monto">{formatMoney(pagosMock.pagos.liquidacion.monto)}</span>
          
          {/* Elemento 4: Subtexto */}
          <span className="action-subtext">Pago 100% seguro y acreditado al instante</span>
          
          {/* Elemento 5: Imagen Mercado Pago (Div para reservar espacio sin imagen rota) */}
          {/* TODO: Reemplazar por la imagen oficial del diseño. */}
          <div className="mercadopago-card-img-placeholder"></div>
          
          {/* Elemento 6: Mensaje de seguridad */}
          <span className="footer-status-msg warning-msg">{pagosMock.pagos.liquidacion.nota}</span>
          
          {/* Elemento 7: Botón */}
          {/* TODO: Integrar botón con link de Mercado Pago */}
          <button className="btn-pago btn-mp" disabled={pagosMock.pagos.liquidacion.pagado}>
            {pagosMock.pagos.liquidacion.pagado ? "PAGADO" : `PAGAR ${formatMoney(pagosMock.pagos.liquidacion.monto)}`}
          </button>

          {/* Elemento 8: Logo Mercado Pago */}
          <div className="mercadopago-logo-footer">
            <span className="mp-footer-text">mercado <span className="light">pago</span></span>
          </div>
        </div>

      </div>
    </>
  );
}
