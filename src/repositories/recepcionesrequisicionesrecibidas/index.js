const constants = require("../../constants");
const Model = require("../../models/recepcionesrequisicionesrecibidas");
const uuidv1 = require("../../../node_modules/uuid/v1");
const mongo = require("mongodb");
const consecutivosmodel = require("../../models/consecutivos");

const v1options = {
  node: [0x01, 0x23, 0x45, 0x67, 0x89, 0xab],
  clockseq: 0x1234,
  msecs: new Date().getTime(),
  nsecs: 5678,
};

uuidv1(v1options);

const repo = {
  listar: async (idEmpresa) => {
    try {
      //find query
      let query = { Empresa: new mongo.ObjectID(idEmpresa) };
      // let query = {
      //   "ArrayMedicamentos.Estado": "Dispensado",
      //   // "Borrador": false,
      // };

      //find object
      let response = await Model.find(query).sort({
        FechaRegistroDispensacion: -1,
      });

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

  buscar: async ({ findObject }) => {
    try {
      //find query
      let query = {};
      query[findObject.key] = findObject.value;

      //find object
      let response = await Model.find(query).sort("Nombre");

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

  insertar: async (objData) => {
    try {
     
      let status, failure_code, failure_message;

      //find object
      let response = await Model.insertMany(objData);
      console.log(response)

     

      //set values
      if (response != null && response.length > 0) {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      } else {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      }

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

  actualizar: async (objData) => {
    try {
      let status, failure_code, failure_message;
      let response = null;
      for (let i = 0; i < objData.length; i++) {
        let objFiltro = { _id: objData[i]._id };

        //find object
        response = await Model.findOneAndUpdate(objFiltro, objData[i]);
      }

      //set values
      if (response != null && response.length > 0) {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      } else {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      }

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
  listarporestado: async (objParameters) => {
    try {
      //find query
      let query = {
        Empresa: new mongo.ObjectID(objParameters.Empresa),
        Destino: objParameters.value,
        Estado: objParameters.key,
      };
      // query = {};

      //let query = { "Codigo": "001" };

      //find object
      let response = await Model.find(query).sort({'FechaRegistroDispensacion': -1});
      console.log(query);
      console.log(response);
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
  listarporsede: async (objParameters) => {
    try {
      //find query
      let query = {
        Destino: objParameters.value,
        Estado: objParameters.key,
      };
      // query = {};

      //let query = { "Codigo": "001" };

      //find object
      let response = await Model.find(query).sort("Estado");
      console.log(query);
      console.log(response);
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

  listarHistorial: async (objData) => {
    try {
      //find query
      let objFiltroMatch = new Object();
      let query = new Object();

      if (objData.Usuario != null && objData.Usuario != "") {
        objFiltroMatch.Usuario = objData.Usuario;
      }
      if (
        objData.IdentificacionPaciente != null &&
        objData.IdentificacionPaciente != ""
      ) {
        objFiltroMatch.IdentificacionPaciente = objData.IdentificacionPaciente;
      }
      if (
        objData.NombreUnidadFuncional != null &&
        objData.NombreUnidadFuncional != ""
      ) {
        objFiltroMatch.NombreUnidadFuncional = objData.NombreUnidadFuncional;
      }
      if (objData.NombrePabellon != null && objData.NombrePabellon != "") {
        objFiltroMatch.NombrePabellon = objData.NombrePabellon;
      }
      if (
        objData.FechaInicio != null &&
        objData.FechaInicio != "" &&
        objData.FechaFin != null &&
        objData.FechaFin != ""
      ) {
        objFiltroMatch.FechaRegistro = {
          $gte: new Date(objData.FechaInicio),
          $lte: new Date(objData.FechaFin),
        };
      }
      if (
        objData.Sede != null &&
        objData.Sede != "" &&
        objData.Sede != undefined
      ) {
        objFiltroMatch.CodigoCentroAtencion = objData.Sede;
      }
      if (
        objData.search != null &&
        objData.search != "" &&
        objData.search != undefined
      ) {
        query = {
          $or: [
            {
              IdentificacionPaciente: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
            {
              Usuario: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
            {
              Pabellon: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
            {
              NombreCentroAtencion: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
            {
              TipoDocumento: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
          ],
        };
      }
      //find object
      let response = await Model.aggregate([
        {
          $match: objFiltroMatch,
        },
        {
          $match: query,
        },
        { $sort: { FechaRegistro: -1 } },
      ]);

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

  eliminar: async (objData) => {
    try {
      let status, failure_code, failure_message;

      let objFiltro = { _id: objData._id };

      //find object
      let response = await Model.findOneAndRemove(objFiltro, objData);

      //set values
      if (response != null && response.length > 0) {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      } else {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      }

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
};
module.exports = repo;
