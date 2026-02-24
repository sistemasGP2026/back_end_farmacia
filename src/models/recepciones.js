const mongoose = require('mongoose');
const schema = mongoose.Schema;

const recepcionesSchema = schema({
    Sede: String,
    IdPaciente: String,
    UsuarioFarmacia: String,
    IdentificacionUsuario: String,
    NombreCama: String,
    IdentificacionPaciente: String,
    NombreCompleto: String,
    Origen: String,
    TipoDocumento: String,
    Sexo: String,
    Piso: String,
    UnidadFuncional: String,
    LogoSexo: {},
    FechaRegistro: Date,
    Edad: String,
    CantidadMedicamentos: Number,
    Erp: String,
    Pabellon: String,
    ArrayMedicamentos: [{
        Cantidad: Number,
        Pendiente: Number,
        Aprovechamiento: Number,
        Entrega: Number,
        NombreUsuario: String,
        CodigoCentroAtencion: String,
        NombreCentroAtencion: String,
        CodigoServicio: String,
        Generico: String,
        MedicamentoZeus: Array
    }]
    

});

const farmacia_recepciones = mongoose.model('farmacia_recepciones', recepcionesSchema);
module.exports = farmacia_recepciones;