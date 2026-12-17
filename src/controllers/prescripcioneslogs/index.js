const listarPorPacientes = require('./listarPorPacientes');
const buscar = require('./buscar');
const insertar = require('./insertar');
const actualizar = require('./actualizar');
const eliminar = require('./eliminar');
const agruparPacientes = require('./agruparPacientes');
const consultarFiltros = require('./consultarFiltros');
const eliminarPorAdmision = require('./eliminarPorAdmision');
const informe = require('./informe');
const consultar = require('./consultar')

module.exports = {
  listarPorPacientes,
  buscar,
  insertar,
  actualizar,
  eliminar,
  agruparPacientes,
  consultarFiltros,
  eliminarPorAdmision,
  informe,
  consultar
}
