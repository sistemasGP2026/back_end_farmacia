const listar = require('./listar');
const buscar = require('./buscar');
const insertar = require('./insertar');
const actualizar = require('./actualizar');
const eliminar = require('./eliminar');
const validarIngreso = require('./validarIngreso');
const listarPorIdentificacion = require('./listarPorIdentificacion');
const listarporestado = require('./listarporestado');
const consultar = require('./consultar');
const informe = require('./informe');
const resumenUltimosTresMeses = require('./resumenUltimosTresMeses');

module.exports = {
  listar,
  buscar,
  insertar,
  actualizar,
  eliminar,
  validarIngreso,
  listarPorIdentificacion,
  consultar,
  listarporestado,
  informe,
  resumenUltimosTresMeses
}
