const constants = require('../../constants');
const objModel = require('../../models/homologacion_bodegasporsedes');
const uuidv1 = require('../../../node_modules/uuid/v1');

const v1options = {
  node: [0x01, 0x23, 0x45, 0x67, 0x89, 0xab],
  clockseq: 0x1234,
  msecs: new Date().getTime(),
  nsecs: 5678
};

uuidv1(v1options);

const repo = {

  listar: async (objFiltro) => {
    try {
      //find query
      let query = {CodigoSede: objFiltro.CodigoSede}
      if (objFiltro.CodigoUnidadFuncional) {
        query.CodigoUnidadFuncional =  objFiltro.CodigoUnidadFuncional
      }
 
      if (objFiltro.UnidadFuncional) {
        query =  { CodigoSede: objFiltro.CodigoSede, NombreUnidadFuncional: { $regex: ".*" + objFiltro.UnidadFuncional.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }
       }
      //find object
      let response = await objModel.find(query).sort('Nombre');

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  listarMasivo: async (objFiltro) => {
    try {
      //find query
      let query = {CodigoSede: {$in: objFiltro.arraySedes}} 
      
      //find object
      let response = await objModel.find(query).sort('Nombre');

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  }

}; module.exports = repo;
