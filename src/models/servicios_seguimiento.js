const mongoose = require('mongoose');
const schema = mongoose.Schema;

const serviciosSeguimientoSchema = schema({
  Codigo: { type: String, index: true },
  Nombre: { type: String, index: true },
  Porcentaje: { type: Number, default: 0 },
  Activo: { type: Boolean, default: true, index: true },
  CreatedAt: { type: Date, default: Date.now },
  UpdatedAt: { type: Date, default: Date.now },
  CodigoSede: { type: String, index: true },
});

const model = mongoose.model('servicios_seguimiento', serviciosSeguimientoSchema);
module.exports = model;
