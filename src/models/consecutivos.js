const mongoose = require('mongoose');
const schema = mongoose.Schema;

const consecutivosSchema = schema({
    Mascara: String
    ,Valor: String
    ,Prefijo: String
});

const consecutivos = mongoose.model('consecutivos', consecutivosSchema);
module.exports = consecutivos;