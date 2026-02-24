const mongoose = require('mongoose');
const schema = mongoose.Schema;

const Schema = schema({
    CodigoSede: String,
    NombreSede: String,
    CodigoUnidadFuncional: String,
    NombreUnidadFuncional: String,
    CodigoBodega: String,
    NombreBodega: String,
});

const modelo = mongoose.model('homologacion_bodegasporsedes', Schema);
module.exports = modelo;