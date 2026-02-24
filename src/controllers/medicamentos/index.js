const listar = require('./listar');
const buscar = require('./buscar');
const insertar = require('./insertar');
const actualizar = require('./actualizar');
const eliminar = require('./eliminar');
const agruparPacientes = require('./agruparPacientes');
const consultar = require('./consultar');
const listarPorCodMed = require('./listarPorCodMed')
const informe = require('./informe')
module.exports = {
  listar,
  buscar,
  insertar,
  actualizar,
  eliminar,
  agruparPacientes,
  consultar,
  listarPorCodMed,
  informe
}
