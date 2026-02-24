const mongoose = require('mongoose');
const schema = mongoose.Schema;

const dispensacionesSchema = schema({
    Sede: String,
    CodigoBodegaUsuario: String,
    NombreBodegaUsuario: String,
    IdPaciente: String,
    NombreCompleto: String,
    UsuarioFarmacia: String,
    IdentificacionUsuario: String,
    TipoDocumento: String,
    IdentificacionPaciente: String,
    Sexo: String,
    Edad: String,
    NombreCama: String,
    Piso: String,
    CodigoModulo: String,
    NombreModulo: String,
    CodigoUnidadFuncional: String,
    UnidadFuncional: String,
    NombreCentroAtencion: String,
    CodigoCentroAtencion: String,
    FechaRegistro: Date,
    CantidadMedicamentos: Number,
    Erp: String,
    CodigoErp: String,
    Pabellon: String,
    IdPlan: String,
    NombrePlan: String,
    Caso: String,
    Borrador: Boolean,
    ArrayMedicamentos: [{
        Cantidad: Number,
        Pendiente: Number,
        FechaPrescripcion: String,
        Posologia: String,
        Medicamento: String,
        Aprovechamiento: Number,
        AprovechamientoSIOS: String,
        Entrega: Number,
        NombreUsuario: String,
        IdentificacionUsuario: String,
        CodigoServicio: String,
        CodigoCentroAtencion: String,
        NombreCentroAtencion: String,
        CodigoServicio: String,
        CodigoEntrega: String,
        Id: String,
        Generico: String,
        Origen: String,
        Productos: Array,
        Caso: String,
        IdPrescripcion: String,
        CodigoPrescripcion: String,
        IdDetallePrescripcion: String,
        Estado: String,
        Pedido24horas: String,
        NombreUnidadFuncional: String,
        CodigoUnidadFuncional: String
    }]
    

});

const farmacia_dispensaciones = mongoose.model('farmacia_dispensaciones', dispensacionesSchema);
module.exports = farmacia_dispensaciones;