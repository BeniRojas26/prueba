import './Login.css';
import logo from '../../assets/images/logo.png';
import loginImage from '../../assets/images/login-image.jpg';

function Login() {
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
            <img src={logo} alt="Barfest Mixology Logo" className="login-logo" />

            <h1>Iniciar Sesion</h1>
            <p className="subtitle">Ingresa para acceder a tu cuenta.</p>

            <form className="login-form">
            <div className="input-group">
                <label htmlFor="email">USUARIO O CORREO ELECTRONICO</label>
                <input
                type="email"
                id="email"
                name="email"
                placeholder="nombre@ejemplo.com"
                />
            </div>

            <div className="input-group">
                <label htmlFor="password">CONTRASENA</label>
                <input
                type="password"
                id="password"
                name="password"
                placeholder="Ingresa tu contrasena"
                />
            </div>

            <div className="login-options">
                <label className="remember-me">
                <input type="checkbox" />
                <span>Recordarme</span>
                </label>

                <a href="#" className="forgot-password">
                Olvide mi contrasena
                </a>
            </div>

            <button type="submit" className="btn-primary">
                INICIAR SESION
            </button>

            <button type="button" className="btn-secondary">
                VOLVER AL INICIO
            </button>
            </form>

            <div className="login-footer">
            <p>
                Aun no tienes acceso? Tu cuenta sera creada una vez confirmado
                el anticipo de tu evento.
            </p>
                <a href="#">Solicitar informacion</a>
            </div>
            </div>
        </div>
    </div>
    </div>
);
}

export default Login;
