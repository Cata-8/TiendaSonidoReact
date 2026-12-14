import { pedir, URL_MENSAJERIA } from "./api";

export type EstadoContacto = "PENDIENTE" | "LEIDO";

export interface Contacto {
    id: number;
    nombreCompleto: string;
    correo: string;
    mensaje: string;
    estado: EstadoContacto;
    fechaCreacion: string;
    respuesta: string | null;
    fechaRespuesta: string | null;
}

const base = `${URL_MENSAJERIA}/api/contactos`;

export const contactosApi = {
    // Público: cualquier visitante puede escribir. Los campos coinciden con la entidad Mensajeria.
    enviar: (nombreCompleto: string, correo: string, mensaje: string) =>
        pedir<Contacto>(base, {
            method: "POST",
            body: JSON.stringify({ nombreCompleto, correo, mensaje }),
        }),

    // Solo ADMIN (el backend responde 403 a un cliente)
    listar: () => pedir<Contacto[]>(base),

    responder: (id: number, respuesta: string) =>
    pedir<Contacto>(`${base}/${id}/respuesta`, {
        method: "PUT",
        body: JSON.stringify({ respuesta }),
    }),

    // Cualquier usuario con sesión: devuelve solo SUS mensajes
    misMensajes: () => pedir<Contacto[]>(`${base}/mios`),

    eliminar: (id: number) => pedir<void>(`${base}/${id}`, { method: "DELETE" }),
};
