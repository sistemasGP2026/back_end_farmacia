const mongoose = require('mongoose');
const schema = mongoose.Schema;

const motivosdevolucionesSchema = schema({
    Nombre: String 
});

const motivosdevoluciones = mongoose.model('motivosdevoluciones', motivosdevolucionesSchema);
module.exports = motivosdevoluciones;