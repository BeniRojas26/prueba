import './DashboardHeader.css';

export default function DashboardHeader({ nombreCliente }) {
  const saludo = nombreCliente && nombreCliente.trim() ? `Hola ${nombreCliente}!` : "Hola!";
  return (
    <div className="dashboard-header-container">
      <h1 className="dashboard-title">{saludo}</h1>
      <p className="dashboard-subtitle">Bienvenido al Panel de Control</p>
    </div>
  );
}

