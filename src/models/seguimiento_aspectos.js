const mongoose = require('mongoose');
const schema = mongoose.Schema;

const seguimientoAspectosSchema = schema({
    SeguimientoId: { type: schema.Types.ObjectId, ref: 'seguimientosalmacenamientos', index: true },
    Servicio: { type: String, index: true },
    FechaRealizacion: { type: Date, index: true },
    Hora: String,
    Grupo: { type: String, index: true },
    Codigo: { type: String, index: true },
    Pregunta: String,
    Resultado: { type: String, index: true }, // CUMPLE | NO_CUMPLE | NA
    Observaciones: String,
    EvidenciaUrl: String,
    EvidenciaUrls: [String],
    CodigoSede: { type: String, index: true },
    CreatedAt: { type: Date, default: Date.now },
    UpdatedAt: { type: Date, default: Date.now }
});

const model = mongoose.model('seguimiento_aspectos', seguimientoAspectosSchema);
module.exports = model;
