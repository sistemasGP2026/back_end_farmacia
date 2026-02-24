const buscar = require('./buscar');
const insertar = require('./insertar');
const actualizar = require('./actualizar');
const eliminar = require('./eliminar');
const listar = require('./listar');
const buscarBorrador = require('./buscarBorrador')
const listarHistorial = require('./listarHistorial')
const consultarFiltros = require('./consultarFiltros')
const informe = require('./informe')

module.exports = {
  buscar,
  insertar,
  actualizar,
  eliminar,
  listar,
  buscarBorrador,
  listarHistorial,
  consultarFiltros,
  informe
}
