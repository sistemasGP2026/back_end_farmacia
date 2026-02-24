const { Number } = require('mongoose');
const mongoose = require('mongoose');
const schema = mongoose.Schema;

const farmacia_devolucionesSchema = schema({
    Sede: String,
    CodigoBodegaUsuario: String,
    NombreBodegaUsuario: String,
    NombreCompleto: String,
    NombreCama: String,
    Edad: Number,
    UsuarioFarmacia: String,
    IdentificacionUsuario: String,
    UnidadFuncional: String,
    CodigoUnidadFuncional: String,
    Piso: String,
    Erp: String,
    CodigoErp: String,
    NombreCentroAtencion: String,
    CodigoCentroAtencion: String,
    Pabellon: String,
    IdentificacionPaciente: String,
    IdPlan: String,
    NombrePlan: String,
    Caso: String,
    TipoDocumento: String,
    FechaRegistro: Date,
    IdPaciente: String,
    CantidadMedicamentos: Number,
    ArrayMedicamentos: [
      {
        NombreUsuario: String,
        CodigoServicio: String,
        CodigoCentroAtencion: String,
        NombreCentroAtencion: String,
        Producto: String,
        CodigoEntrega: String,
        MovimientoEntrega: String,
        Id: String,
        Generico: String,
        Origen: String,
        IdPrescripcion: String,
        CodigoPrescripcion: String,
        Posologia: String,
        Generico: String,
        IdDetallePrescripcion: String,
        Estado: String,
        IdDevolucion: String,
        Codigo: String,
        Lote: String,
        CantidadDevolver: Number,
        Costo: Number,
        Pendiente: Number,
        Aprovechamiento: Number,
        Pedido24horas: String,
        SolicitadoDevolver: Number
      }
    ]
  

});


const farmacia_devoluciones = mongoose.model('farmacia_devoluciones', farmacia_devolucionesSchema);
module.exports = farmacia_devoluciones;