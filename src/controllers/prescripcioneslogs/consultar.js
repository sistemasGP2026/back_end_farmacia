const Joi = require('joi');
const moment = require('moment');
const inputValidation = require('../../middlewares/inputValidation');
const repository = require('../../repositories/prescripcioneslogs');
const constants = require('../../constants');

const fecha = Joi.string().regex(/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))?$/);
const texto = Joi.string().min(1).max(256);
const schema = {
  body: Joi.object().keys({
    FechaInicio: fecha,
    FechaFin: fecha,
    UnidadFuncional: texto,
    Administradora: texto,
    Plan: Joi.number().integer().strict(),
    CentroAtencion: texto,
    Modulo: texto,
    UsuarioEliminacion: texto,
    MotivoEliminacion: texto,
    tamanoPagina: Joi.number().integer().min(1).max(100).strict(),
    cursor: Joi.string().regex(/^[0-9a-fA-F]{24}$/)
  }).and('FechaInicio', 'FechaFin').required()
};

async function handler(req, res, next) {
  try {
    const filtros = Object.assign({}, req.body);
    if (filtros.FechaInicio) {
      const inicio = moment.utc(filtros.FechaInicio, moment.ISO_8601, true);
      const fin = moment.utc(filtros.FechaFin, moment.ISO_8601, true);
      if (!inicio.isValid() || !fin.isValid()) {
        return res.status(400).json({ Error: true, Mensaje: 'Las fechas deben ser fechas ISO 8601 válidas.' });
      }
      if (filtros.FechaFin.length === 10) {
        fin.endOf('day');
      }
      if (inicio.isAfter(fin)) {
        return res.status(400).json({ Error: true, Mensaje: 'FechaInicio no puede ser posterior a FechaFin.' });
      }
      filtros.FechaInicio = inicio.toDate();
      filtros.FechaFin = fin.toDate();
    }

    const response = await repository.consultar(filtros);
    if (response.status === constants.INTERNAL_ERROR_MESSAGE) {
      return res.status(500).json({
        Error: true,
        Mensaje: response.failure_message,
        code: response.failure_code
      });
    }
    return res.status(200).json({
      datos: response.datos,
      paginacion: response.paginacion,
      Error: false,
      Mensaje: 'OK'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = [inputValidation.validate(schema), handler];
