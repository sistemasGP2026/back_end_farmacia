const mongoose = require('mongoose');

let Schema = mongoose.Schema;

let dispensacionesHistoricosSchema = new Schema({
  ArrayMedicamentos: [],
  Borrador: Boolean,
  Caso: String,
  CentroAtencion: String,
  CodigoBodegaUsuario: String,
  CodigoCentroAtencion: String,
  CodigoErp: String,
  CodigoPabellon: String,
  CodigoServicio: String,
  CodigoUnidadFuncional: String,
  Edad: String,
  Erp: String,
  FechaRegistro: Date,
  IdPaciente: String,
  IdPlan: String,
  IdentificacionPaciente: String,
  NombreBodegaUsuario: String,
  NombreCama: String,
  NombreCentroAtencion: String,
  NombreCompleto: String,
  NombrePabellon: String,
  NombrePlan: String,
  NombreUnidadFuncional: String,
  Pabellon: String,
  Piso: String,
  Plan: String,
  Sede: String,
  TipoDocumento: String,
  UnidadFuncional: String,
  UsuarioFarmacia: String
}, { collection: 'dispensaciones_historicos' });

module.exports = mongoose.model('dispensaciones_historicos', dispensacionesHistoricosSchema);
