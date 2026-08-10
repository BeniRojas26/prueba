import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import api from "../../api/axios.js";
import "./testimonials.css";

export default function Testimonials() {
    const [encuestas, setEncuestas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const obtenerEncuestas = async () => {
            try {
                const response = await api.get("api/encuestas/publicas");

                const data = Array.isArray(response.data)
                    ? response.data
                    : [];

                setEncuestas(data);
            } catch (error) {
                console.error(
                    "Error cargando opiniones:",
                    error
                );
            } finally {
                setLoading(false);
            }
        };

        obtenerEncuestas();
    }, []);

    if (loading || encuestas.length === 0) {
        return null;
    }

    return (
        <section className="testimonials-section">

            <div className="testimonials-header">
                <span className="testimonials-label">
                    EXPERIENCIAS BARFEST
                </span>

                <h2>
                    Lo que dicen nuestros clientes
                </h2>

                <p>
                    Cada evento es especial. Esto es lo que
                    nuestros clientes opinan de su experiencia.
                </p>
            </div>

            <div className="testimonials-grid">

                {encuestas.slice(0, 6).map((encuesta) => (

                    <article
                        className="testimonial-card"
                        key={encuesta.id_encuesta}
                    >

                        <div className="testimonial-stars">
                            {[1, 2, 3, 4, 5].map((estrella) => (
                                <Star
                                    key={estrella}
                                    size={18}
                                    fill={
                                        estrella <=
                                        Number(encuesta.calificacion)
                                            ? "currentColor"
                                            : "none"
                                    }
                                />
                            ))}
                        </div>

                        <p className="testimonial-comment">
                            "{encuesta.comentario}"
                        </p>

                        <div className="testimonial-footer">
                            <div className="testimonial-avatar">
                                ★
                            </div>

                            <div>
                                <strong>
                                    Cliente Barfest
                                </strong>

                                <span>
                                    Experiencia Barfest
                                </span>
                            </div>
                        </div>

                    </article>

                ))}

            </div>

        </section>
    );
}