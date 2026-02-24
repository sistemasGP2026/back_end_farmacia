const mongoose = require('mongoose');
const schema = mongoose.Schema;

const recepcionesSchema = schema({
    Sede: String,
    UsuarioFarmacia: String,
    IdentificacionUsuario: String,
    Usuario: String,
    Observaciones: String,
    SedeDestino: String,
    FechaRegistroSolicitudRequisicion: Date,
    txtFechaRegistroSolicitudRequisicion: String,
    FechaRegistroDispensacion: Date,
    txtFechaRegistroDispensacion: String,
    txtHoraRegistroDispensacion: String,
    CodigoUnidades: String,
    Unidades: String,
    CantidadMedicamentos: Number,
    Estado: String,
    Empresa: { type: schema.Types.ObjectId, ref: 'empresas' },
    ArrayMedicamentos: [{
        Codigo: String,
        Id: String,
        Descripcion: String,
        Cantidad: Number,
        Pendiente: Number,
        Aprovechamiento: Number,
        EstadoAprovechamiento: Boolean,
        Entrega: Number,
        Productos: Array,
        Consecutivo: String,
        Estado: String, //Dispensado
        ValorParcial: String,
    }]
    

});

const farmacia_recepciones = mongoose.model('farmacia_recepciones_recibidas', recepcionesSchema);
module.exports = farmacia_recepciones;