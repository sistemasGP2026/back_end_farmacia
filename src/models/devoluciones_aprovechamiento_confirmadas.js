const { Number } = require('mongoose');
const mongoose = require('mongoose');
const schema = mongoose.Schema;

const farmacia_devolucionesSchema = schema({
  Sede: String,
  NombreCompleto: String,
  UsuarioFarmacia: String,
  IdentificacionUsuario: String,
  CodigoBodegaUsuario: String,
  NombreBodegaUsuario: String,
  NombreCama: String,
  Edad: Number,
  UnidadFuncional: String,
  CodigoUnidadFuncional: String,
  Piso: String,
  Erp: String,
  TipoDocumento: String,
  CodigoErp: String,
  NombreCentroAtencion: String,
  CodigoCentroAtencion: String,
  Pabellon: String,
  IdentificacionPaciente: String,
  Caso: String,
  FechaRegistro: Date,
  IdPaciente: String,
  CantidadMedicamentos: Number,
  Caso: String,
  NombreUnidadFuncional: String,
  CodigoPlan: String,
  NombrePlan: String,
  MotivoDevolucion: String,
  ArrayMedicamentos: [
    {
      NombreUsuario: String,
      CodigoServicio: String,
      CodigoCentroAtencion: String,
      NombreCentroAtencion: String,
      CodigoServicio: String,
      CodigoEntrega: String,
      Id: String,
      Generico: String,
      Origen: String,
      IdPrescripcion: String,
      CodigoPrescripcion: String,
      IdDetallePrescripcion: String,
      Estado: String,
      IdDevolucion: String,
      Codigo: String,
      Lote: String,
      CantidadDevolver: Number,
      Costo: Number,
      Pendiente: Number,
      Producto: String,
      Aprovechamiento: Number,
      SolicitadoDevolver: Number
    }
  ]


});


const farmacia_devoluciones = mongoose.model('farmacia_devoluciones_aprovechamiento_confirmadas', farmacia_devolucionesSchema);
module.exports = farmacia_devoluciones;