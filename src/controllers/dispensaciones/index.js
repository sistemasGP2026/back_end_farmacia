const buscar = require('./buscar');
const insertar = require('./insertar');
const actualizar = require('./actualizar');
const eliminar = require('./eliminar');
const listar = require('./listar');
const buscarBorrador = require('./buscarBorrador')
const listarHistorial = require('./listarHistorial')
const consultarFiltros = require('./consultarFiltros')
const informe = require('./informe')
const listarPacientes = require('./listarPacientes')
const listarProductos = require('./listarProductos')
const AudiroriaMedicamentos = require('./AudiroriaMedicamentos')
const informeAprovechamiento = require('./informeAprovechamiento')
const consultarHistorial = require('./consultarHistorial')
const informeDescuentos = require('./informeDescuentos')
const informePeriodo = require('./informePeriodo')
const informeTiempoCiclo = require('./informeTiempoCiclo')
const informeMasivo = require('./informeMasivo')
const informeMasivoCsv = require('./informeMasivoCsv')

module.exports = {
  buscar,
  insertar,
  actualizar,
  eliminar,
  listar,
  buscarBorrador,
  listarHistorial,
  consultarFiltros,
  informe,
  listarPacientes,
  listarProductos,
  AudiroriaMedicamentos,
  informeAprovechamiento,
  consultarHistorial,
  informeDescuentos,
  informePeriodo,
  informeTiempoCiclo,
  informeMasivo,
  informeMasivoCsv
}
