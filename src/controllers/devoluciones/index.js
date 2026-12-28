const listarPorPacientes = require('./listarPorPacientes');
const buscar = require('./buscar');
const insertar = require('./insertar');
const actualizar = require('./actualizar');
const eliminar = require('./eliminar');
const agruparPacientes = require('./agruparPacientes');
const consultarFiltros = require('./consultarFiltros');
const consultarporAdmision = require('./consultarPorAdmision');
const informe = require('./informe');
const resumenUltimosTresMeses = require('./resumenUltimosTresMeses');

module.exports = {
  listarPorPacientes,
  buscar,
  insertar,
  actualizar,
  eliminar,
  agruparPacientes,
  consultarFiltros,
  consultarporAdmision,
  informe,
  resumenUltimosTresMeses
}
