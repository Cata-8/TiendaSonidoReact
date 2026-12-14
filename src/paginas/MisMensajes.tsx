import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mensajeDeError } from "../services/api";
import { contactosApi, type Contacto } from "../services/contactosApi";

// Mensajes que el usuario envió por el formulario de contacto, con la respuesta del administrador (si ya la hay).
function MisMensajes(){
    const [mensajes, setMensajes] = useState<Contacto[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        contactosApi.misMensajes()                       // GET /api/contactos/mios
            .then(setMensajes)
            .catch((e) => setError(mensajeDeError(e)))
            .finally(() => setCargando(false));
    }, []);

    return(
        <div className="container mt-5 mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="mb-0">Mis mensajes</h2>
                <Link to="/contacto" className="btn btn-primary">Enviar nuevo mensaje</Link>
            </div>

            {cargando && <p>Cargando mensajes...</p>}
            {error && <div className="alert alert-danger">{error}</div>}
            {!cargando && !error && mensajes.length === 0 && (
                <p>Aún no has enviado ningún mensaje.</p>
            )}

            {mensajes.map((m) => (
                <div key={m.id} className="card shadow-sm p-3 mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="text-secondary">
                            Enviado el {new Date(m.fechaCreacion).toLocaleString("es-CL")}
                        </small>
                        <span className={`badge ${m.respuesta ? "bg-success" : "bg-warning text-dark"}`}>
                            {m.respuesta ? "Respondido" : "Pendiente"}
                        </span>
                    </div>

                    <p className="mb-3">{m.mensaje}</p>

                    {m.respuesta ? (
                        <div className="border-start border-success border-3 ps-3">
                            <strong>Respuesta de Sonido Vivo</strong>
                            {m.fechaRespuesta && (
                                <small className="text-secondary ms-2">
                                    ({new Date(m.fechaRespuesta).toLocaleString("es-CL")})
                                </small>
                            )}
                            <p className="mb-0 mt-1">{m.respuesta}</p>
                        </div>
                    ) : (
                        <p className="text-secondary mb-0">Aún no hemos respondido este mensaje.</p>
                    )}
                </div>
            ))}
        </div>
    );
}

export default MisMensajes;