const mongoose = require('mongoose');
const schema = mongoose.Schema;

const seguimientoAlmacenamientoHistoricoSchema = schema({
  SeguimientoId: { type: schema.Types.ObjectId, index: true },
  Accion: { type: String, required: true }, // ACTUALIZACION | ELIMINACION
  UsuarioCambioId: { type: schema.Types.ObjectId, ref: 'usuarios', index: true },
  UsuarioCambioNombre: String,
  CodigoSede: { type: String, index: true },
  FechaCambio: { type: Date, default: Date.now, index: true },
  EstadoAnterior: schema.Types.Mixed,
  EstadoNuevo: schema.Types.Mixed,
  CreatedAt: { type: Date, default: Date.now },
});

seguimientoAlmacenamientoHistoricoSchema.index({ SeguimientoId: 1, FechaCambio: -1 });

const model = mongoose.model(
  'seguimientosalmacenamientos_historicos',
  seguimientoAlmacenamientoHistoricoSchema,
);
module.exports = model;