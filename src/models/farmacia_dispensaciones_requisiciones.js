const mongoose = require('mongoose');
const schema = mongoose.Schema;

const dispensaciones_RequisicionesSchema = schema({
    Sede: String,
    Usuario: String,
    UsuarioFarmacia: String,
    IdentificacionUsuario: String,
    Observaciones: String,
    SedeDestino: String,
    FechaRegistroSolicitudRequisicion: Date,
    txtFechaRegistroSolicitudRequisicion: String,
    FechaRegistroDispensacion: Date,
    txtFechaRegistroDispensacion: String,
    txtHoraRegistroDispensacion: String,
    Unidades: String,
    CodigoUnidades: String,
    CantidadMedicamentos: Number,
    Estado: String,
    UsuarioSolicitud: String,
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
        ValorParcial: String,
        Estado: String //Dispensado
    }]
    

});

const dispensaciones_requisiciones = mongoose.model('farmacia_dispensaciones_requisiciones', dispensaciones_RequisicionesSchema);
module.exports = dispensaciones_requisiciones;