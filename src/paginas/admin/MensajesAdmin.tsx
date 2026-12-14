import { Fragment, useEffect, useState } from "react";
import PaginaAdmin from "../../layouts/PaginaAdmin";
import { mensajeDeError } from "../../services/api";
import { contactosApi, type Contacto } from "../../services/contactosApi";

// Mensajes del formulario de contacto. Solo ADMIN: el backend responde 403 a cualquier otro rol.
function MensajesAdmin(){
    const [mensajes, setMensajes] = useState<Contacto[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    // Respuesta en edición: qué mensaje se está respondiendo y el texto escrito
    const [respondiendoId, setRespondiendoId] = useState<number | null>(null);
    const [textoRespuesta, setTextoRespuesta] = useState("");
    const [enviando, setEnviando] = useState(false);

    const cargar = async () => {
        setCargando(true);
        setError("");
        try {
            setMensajes(await contactosApi.listar());
        } catch (e) {
            setError(mensajeDeError(e));
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        void cargar();
    }, []);

    const abrirRespuesta = (id: number) => {
        setRespondiendoId(id);
        setTextoRespuesta("");
    };

    const cancelarRespuesta = () => {
        setRespondiendoId(null);
        setTextoRespuesta("");
    };

    const enviarRespuesta = async (id: number) => {
        if (!textoRespuesta.trim()) {
            alert("Escribe una respuesta antes de enviar.");
            return;
        }
        setEnviando(true);
        try {
            const actualizado = await contactosApi.responder(id, textoRespuesta);   // PUT /api/contactos/{id}/respuesta
            setMensajes((lista) => lista.map((m) => (m.id === id ? actualizado : m)));
            cancelarRespuesta();
        } catch (e) {
            alert(mensajeDeError(e));
        } finally {
            setEnviando(false);
        }
    };

    const eliminar = async (id: number) => {
        if (!confirm("¿Seguro que quieres eliminar este mensaje?")) return;
        try {
            await contactosApi.eliminar(id);
            setMensajes((lista) => lista.filter((m) => m.id !== id));
        } catch (e) {
            alert(mensajeDeError(e));
        }
    };

    return(
        <PaginaAdmin titulo="Mensajes de contacto">
            <div className="admin-panel-box">
                {cargando && <p>Cargando mensajes...</p>}
                {error && (
                    <div className="alert alert-danger">
                        {error} <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={cargar}>Reintentar</button>
                    </div>
                )}
                {!cargando && !error && mensajes.length === 0 && <p>No hay mensajes todavía.</p>}

                {mensajes.length > 0 && (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Nombre</th>
                                    <th>Correo</th>
                                    <th>Mensaje</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {mensajes.map((m) => (
                                    <Fragment key={m.id}>
                                        <tr>
                                            <td>{new Date(m.fechaCreacion).toLocaleString("es-CL")}</td>
                                            <td>{m.nombreCompleto}</td>
                                            <td>{m.correo}</td>
                                            <td>{m.mensaje}</td>
                                            <td>
                                                <span className={`badge ${m.estado === "LEIDO" ? "bg-success" : "bg-warning text-dark"}`}>
                                                    {m.estado}
                                                </span>
                                            </td>
                                            <td>
                                                {m.estado === "PENDIENTE" && (
                                                    <button type="button" className="btn-admin me-2" onClick={() => abrirRespuesta(m.id)}>
                                                        <i className="bi bi-reply"></i> Responder
                                                    </button>
                                                )}
                                                <button type="button" className="btn-admin btn-admin-secundario" onClick={() => eliminar(m.id)}>
                                                    <i className="bi bi-trash"></i> Eliminar
                                                </button>
                                            </td>
                                        </tr>

                                        {/* Editor de respuesta (solo para el mensaje que se está respondiendo) */}
                                        {respondiendoId === m.id && (
                                            <tr>
                                                <td colSpan={6}>
                                                    <label className="form-label">Respuesta para {m.nombreCompleto}</label>
                                                    <textarea
                                                        className="form-control mb-2"
                                                        rows={4}
                                                        maxLength={2000}
                                                        value={textoRespuesta}
                                                        onChange={(e) => setTextoRespuesta(e.target.value)}
                                                        placeholder="Escribe tu respuesta..."
                                                    />
                                                    <button type="button" className="btn-admin me-2" disabled={enviando} onClick={() => enviarRespuesta(m.id)}>
                                                        {enviando ? "Enviando..." : "Enviar respuesta"}
                                                    </button>
                                                    <button type="button" className="btn-admin btn-admin-secundario" disabled={enviando} onClick={cancelarRespuesta}>
                                                        Cancelar
                                                    </button>
                                                </td>
                                            </tr>
                                        )}

                                        {/* Respuesta ya enviada */}
                                        {m.respuesta && (
                                            <tr>
                                                <td colSpan={6}>
                                                    <strong>Respuesta</strong>
                                                    {m.fechaRespuesta && <> ({new Date(m.fechaRespuesta).toLocaleString("es-CL")})</>}
                                                    <p className="mb-0">{m.respuesta}</p>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </PaginaAdmin>
    )
}

export default MensajesAdmin;