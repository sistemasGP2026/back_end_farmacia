const listarPorPacientes = require('./listarPorPacientes');
const buscar = require('./buscar');
const insertar = require('./insertar');
const actualizar = require('./actualizar');
const eliminar = require('./eliminar');
const agruparPacientes = require('./agruparPacientes');
const consultarFiltros = require('./consultarFiltros');
const eliminarPorAdmision = require('./eliminarPorAdmision');
const eliminarPorId = require('./eliminarPorId');
const informe = require('./informe');
const ActualizarUnidad = require('./ActualizarUnidad');
const informeGlobal = require('./informeGlobal');
const archivadasUltimosSeisMeses = require('./archivadasUltimosTresMeses');
const resumenMesActual = require('./resumenMesActual');
const medicamentoPendientes = require('./medicamentoPendientes');
const informeAuditoria = require('./informeAuditoria');

module.exports = {
  listarPorPacientes,
  buscar,
  insertar,
  actualizar,
  eliminar,
  agruparPacientes,
  consultarFiltros,
  eliminarPorAdmision,
  eliminarPorId,
  informe,
  ActualizarUnidad,
  informeGlobal,
  archivadasUltimosSeisMeses,
  resumenMesActual,
  medicamentoPendientes,
  informeAuditoria
}
