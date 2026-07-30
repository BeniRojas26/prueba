import "./Login.css";
import logo from "../../../assets/images/logo.png";
import loginImage from "../../../assets/images/login-image.jpg";
import { useState, useEffect } from "react";
// 1. Importar useLocation junto a useNavigate
import { useNavigate, useLocation } from "react-router-dom";

function Login() {
  const [usuario, setUsuario] = useState("");
  const [contraseña, setContraseña] = useState("");

  const navigate = useNavigate();
  // 2. Hook de ubicación
  const location = useLocation();

  // Lee de forma segura 'from' usando encadenamiento opcional ?.
  // Si no hay origen previo (location.state es null), toma "/admin" como fallback
  const from = location.state?.from?.pathname || "/admin";

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem("usuario");

    if (usuarioGuardado) {
      const usuarioObj = JSON.parse(usuarioGuardado);

      if (usuarioObj.rol === "admin") {
        // Redirige al destino previsto si ya está autenticado
        navigate(from, { replace: true });
      } else if (usuarioObj.rol === "cliente") {
        // Redirige al dashboard de cliente si es rol cliente
        navigate("/cliente/dashboard", { replace: true });
      }
    }
  }, [navigate, from]); // 3. Se agregaron las dependencias

  const iniciarSesion = async (e) => {
    e.preventDefault();
    try {
      const respuesta = await fetch("http://localhost:4000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          usuario: usuario,
          contraseña: contraseña,
        }),
      });

      const data = await respuesta.json();
      console.log(data);

      if (respuesta.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("usuario", JSON.stringify(data.usuario));

        if (data.usuario.rol === "admin") {
          // 4. Redirección dinámica hacia la página protegida que intentó acceder
          navigate(from, { replace: true });
        } else if (data.usuario.rol === "cliente") {
          // Redirección al panel del cliente
          navigate("/cliente/dashboard", { replace: true });
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-left">
          <img
            src={loginImage}
            alt="Barfest Mixology"
            className="login-background-image"
          />

          <div className="login-overlay-text">
            <p className="welcome-text">Bienvenido a Barfest Mixology</p>
            <p className="description-text">
              Gestiona tu evento y vive una experiencia premium.
            </p>

            <ul className="features-list">
              <li>EVENTOS PERSONALIZADOS</li>
              <li>ATENCION EXCLUSIVA</li>
              <li>SEGUIMIENTO DE TU EVENTO</li>
            </ul>
          </div>
        </div>

        <div className="login-right">
          <div className="login-card">
            <img
              src={logo}
              alt="Barfest Mixology Logo"
              className="login-logo"
            />

            <h1>Iniciar Sesión</h1>
            <p className="subtitle">Ingresa para acceder a tu cuenta.</p>

            <form className="login-form" onSubmit={iniciarSesion}>
              <div className="input-group">
                <label htmlFor="usuario">USUARIO O CORREO ELECTRÓNICO</label>
                <input
                  type="text"
                  id="usuario"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  placeholder="Ingrese su usuario"
                />
              </div>

              <div className="input-group">
                <label htmlFor="password">CONTRASEÑA</label>
                <input
                  type="password"
                  id="password"
                  value={contraseña}
                  onChange={(e) => setContraseña(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                />
              </div>

              <div className="login-options">
                <label className="remember-me">
                  <input type="checkbox" />
                  <span>Recordarme</span>
                </label>

                <a href="#" className="forgot-password">
                  Olvidé mi contraseña
                </a>
              </div>

              <button type="submit" className="btn-primary">
                INICIAR SESIÓN
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/")}
              >
                VOLVER AL INICIO
              </button>
            </form>

            <div className="login-footer">
              <p>
                ¿Aún no tienes acceso? Tu cuenta será creada una vez confirmado
                el anticipo de tu evento.
              </p>
              <a href="#">Solicitar información</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
