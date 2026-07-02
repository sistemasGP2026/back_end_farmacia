const constants = require('../../constants');
const objModel = require('../../models/servicios_seguimiento');

const repo = {
  listar: async (value) => {
    try {
      const response = await objModel.find({CodigoSede: value}).sort('Nombre');
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  buscar: async ({ findObject }) => {
    try {
      const query = {};
      query[findObject.key] = findObject.value;

      const response = await objModel.find(query).sort('Nombre');
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  insertar: async (objData) => {
    try {
      const porcentaje = Number(objData.Porcentaje);
      const payload = {
        Codigo: objData.Codigo || '',
        Nombre: objData.Nombre || '',
        CodigoSede: objData.CodigoSede || '',
        Porcentaje: Number.isFinite(porcentaje) ? porcentaje : 0,
        Activo: objData.Activo !== false,
        CreatedAt: objData.CreatedAt || new Date(),
        UpdatedAt: new Date(),
      };

      const response = await objModel.insertMany([payload]);
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  actualizar: async (objData) => {
    try {
      const objFiltro = { _id: objData._id };
      const porcentaje = Number(objData.Porcentaje);
      const payload = {
        Codigo: objData.Codigo || '',
        Nombre: objData.Nombre || '',
        Porcentaje: Number.isFinite(porcentaje) ? porcentaje : 0,
        Activo: objData.Activo !== false,
        UpdatedAt: new Date(),
      };

      const response = await objModel.findOneAndUpdate(objFiltro, payload, {
        new: true,
      });

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  eliminar: async (objData) => {
    try {
      const objFiltro = { _id: objData._id };
      const response = await objModel.findOneAndRemove(objFiltro);

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },
};

module.exports = repo;
