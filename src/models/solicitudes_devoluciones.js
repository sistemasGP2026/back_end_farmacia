const { Number, Date } = require('mongoose');
const mongoose = require('mongoose');
const schema = mongoose.Schema;

const solicitudes_devolucionesSchema = schema({
  UsuarioFarmacia: String,
  IdentificacionUsuario: String,
  Sede: String,
  FechaRegistro: Date,
  NombrePaciente: String,
  IdentificacionPaciente: String,
  IdSede: String,
  Usuario: String,
  TipoDocumento: String,
  IdPaciente: String,
  CantidadMedicamentos: Number,
  CodigoCentroAtencion: String,
  NombreCentroAtencion: String,
  CodigoUnidadFuncional: String,
  NombreUnidadFuncional: String,
  NombrePabellon: String,
  NombreCama: String,
  Caso: String,
  NombrePabellon: String,
  Piso: String,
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
      Producto: String,
      Lote: String,
      CantidadDevolver: Number,
      Costo: Number,
      Pendiente: Number,
      SolicitadoDevolver: Number
    }
  ]


});


const solicitudes_devoluciones = mongoose.model('farmacia_solicitudes_devoluciones', solicitudes_devolucionesSchema);
module.exports = solicitudes_devoluciones;