const mongoose = require('mongoose');
const schema = mongoose.Schema;

const seguimientosAlmacenamientosSchema = schema({
    // Servicio: se mantiene para compatibilidad (usado en reportes como código/identificador corto)
    Servicio: String,
    // Nuevos campos: servicio seleccionado desde ServiciosSeguimiento
    ServicioId: { type: schema.Types.ObjectId, ref: 'servicios_seguimiento', index: true },
    ServicioNombre: String,
    Fecha: Date,
    Hora: String,
    Aspectos: [
        {
            Codigo: String,
            Seccion: String,
            Pregunta: String,
            Resultado: String, // CUMPLE | NO_CUMPLE | NA
            Observaciones: String,
            EvidenciaUrl: String,
            EvidenciaUrls: [String]
        }
    ],
    RealizadoPorId: { type: schema.Types.ObjectId, ref: 'usuarios', index: true },
    RealizadoPor: String,
    RevisadoPor: String,
    RevisadoPorFirma: String,
    CodigoSede: String,
    CreatedAt: { type: Date, default: Date.now },
    UpdatedAt: { type: Date, default: Date.now }
});

const model = mongoose.model('seguimientosalmacenamientos', seguimientosAlmacenamientosSchema);
module.exports = model;
