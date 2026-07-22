import "./Login.css";
import logo from "../../../assets/images/logo.png";
import loginImage from "../../../assets/images/login-image.jpg";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
    const [usuario, setUsuario] = useState("");
    const [contraseña, setContraseña] = useState("");

    const navigate = useNavigate();
    useEffect(() => {
        const usuarioGuardado = localStorage.getItem("usuario");

        if(usuarioGuardado){
            const usuario = JSON.parse(usuarioGuardado);

            if(usuario.rol === "admin"){
                navigate("/admin", {replace:true});
            }
        }
    })

    const iniciarSesion = async (e) => {
        e.preventDefault();
        try{
            const respuesta = await fetch("http://localhost:4000/auth/login",{
                method: "post",
                headers: {
                    "Content-Type": "application/json" 
                },
                body: JSON.stringify({
                    usuario: usuario,
                    contraseña: contraseña
                })
            }); 

            const data = await respuesta.json();
            console.log(data);

            if(respuesta.ok){
                localStorage.setItem(
                    "token",
                    data.token
                );
                localStorage.setItem(
                    "usuario",
                    JSON.stringify(data.usuario)
                );

                if(data.usuario.rol === "admin"){
                    navigate("/admin");
                }
            }
        } catch(error){
            console.error(error);
        }
    }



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

            <h1>Iniciar Sesion</h1>
            <p className="subtitle">Ingresa para acceder a tu cuenta.</p>

            <form className="login-form" onSubmit={iniciarSesion}>
            <div className="input-group">
                <label htmlFor="email">USUARIO O CORREO ELECTRONICO</label>
                <input
                type="text"
                id="usuario"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="Ingrese su usuario"
                />
            </div>

            <div className="input-group">
                <label htmlFor="password">CONTRASENA</label>
                <input
                type="password"
                id="password"
                value={contraseña}
                onChange={(e) => setContraseña(e.target.value)}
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
