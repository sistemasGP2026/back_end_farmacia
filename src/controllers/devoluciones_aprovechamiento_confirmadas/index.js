const buscar = require('./buscar');
const insertar = require('./insertar');
const actualizar = require('./actualizar');
const eliminar = require('./eliminar');
const listar = require('./listar');
const listarHistorial = require('./listarHistorial')
const informeAprovechamiento = require('./informeAprovechamiento')

module.exports = {
  buscar,
  insertar,
  actualizar,
  eliminar,
  listar,
  listarHistorial,
  informeAprovechamiento
}
