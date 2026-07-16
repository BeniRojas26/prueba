import axios from 'axios';
import { useState } from "react";

import './Login.css';
import logo from '../../assets/images/logo.png';
import loginImage from '../../assets/images/login-image.jpg';

function Login() {

    const [formulario, setFormulario] = useState({
        usuario: "",
        contraseña: ""
    });

    const handleChange = (e) => {
        setFormulario({
            ...formulario,
            [e.target.name]: e.target.value
        })
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try{
            const respuesta = await axios.post(
                "http://localhost:4000/auth/login",
                formulario
            );
            console.log(respuesta.data);

            localStorage.setItem(
                "token",
                respuesta.data.token
            )
            
            localStorage.setItem(
                "usuario",
                JSON.stringify(respuesta.data.usuario)
            )    

        }catch (error){

            console.log(error)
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
            <img src={logo} alt="Barfest Mixology Logo" className="login-logo" />

            <h1>Iniciar Sesion</h1>
            <p className="subtitle">Ingresa para acceder a tu cuenta.</p>

            <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
                <label htmlFor="email">USUARIO O CORREO ELECTRONICO</label>
                <input
                type="text"
                id="usuario"
                name="usuario"
                placeholder="usuario"
                value={formulario.usuario}
                onChange={handleChange}
                />
            </div>

            <div className="input-group">
                <label htmlFor="password">CONTRASENA</label>
                <input
                type="password"
                id="contraseña"
                name="contraseña"
                placeholder="Ingresa tu contrasena"
                value={formulario.contraseña}
                onChange={handleChange}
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
