const constants = require('../../constants');
const Model = require('../../models/farmacia_devoluciones');
const uuidv1 = require('../../../node_modules/uuid/v1');
const mongo = require('mongodb');

const v1options = {
  node: [0x01, 0x23, 0x45, 0x67, 0x89, 0xab],
  clockseq: 0x1234,
  msecs: new Date().getTime(),
  nsecs: 5678
};

uuidv1(v1options);

const repo = {

  listar: async (idEmpresa) => {
    try {
      //find query
      // let query = {"Empresa": new mongo.ObjectID(idEmpresa)};
      let query = {
        "ArrayMedicamentos.Estado": "Dispensado",
        "Borrador": false,
      };
      //find object
      let response = await Model.find(query).sort({ 'FechaRegistro': 1 });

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

  informe: async (objData) => {
    try {
      //find query
      let query = {};

      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin 
        Fin = Fin + ":00.000Z"
        let FechaInicio = objData.FechaInicio 
        FechaInicio = FechaInicio + ":00.000Z"
        query.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }
      if (objData.Sede) {
        query.CodigoCentroAtencion = objData.Sede;
      }

      //find object
      let response = await Model.aggregate([
        { $match: query },
        {
          $unwind: "$ArrayMedicamentos"
        }, 
        {
          $project: {
            _id: "$_id",
            FechaRegistro: "$FechaRegistro",
            Paciente: "$NombreCompleto",
            IdentificacionPaciente: "$IdentificacionPaciente",
            Edad: "$Edad",
            UnidadFuncional: "$UnidadFuncional",
            Erp: "$Erp",
            CentroAtencion: "$NombreCentroAtencion",
            Caso: "$Caso",
            Plan: "$Plan",
            UsuarioFarmacia: "$UsuarioFarmacia",
            TipoDocumento: "$TipoDocumento",
            Medicamento: "$ArrayMedicamentos.Generico", 
            CantidadMedicamento: "$CantidadMedicamentos", 
            Producto: "$ArrayMedicamentos.Generico",
            CodigoEntrega: "$ArrayMedicamentos.MovimientoEntrega",
            Codigo: "$ArrayMedicamentos.Producto",
            CantidadProducto: "$ArrayMedicamentos.CantidadDevolver", 
            CodigoBodegaUsuario: "$CodigoBodegaUsuario",
            NombreBodegaUsuario: "$NombreBodegaUsuario"
          }
        }
      ])

      // find(query).sort('Nombre');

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

      if (objData.NombreUsuario != null && objData.NombreUsuario != "") {
        objFiltroMatch.NombreUsuario = objData.NombreUsuario
      }
      if (objData.IdentificacionPaciente != null && objData.IdentificacionPaciente != "") {
        objFiltroMatch.IdentificacionPaciente = objData.IdentificacionPaciente
      }
      if (objData.NombreUnidadFuncional != null && objData.NombreUnidadFuncional != "") {
        objFiltroMatch.NombreUnidadFuncional = objData.NombreUnidadFuncional
      }
      if (objData.NombrePabellon != null && objData.NombrePabellon != "") {
        objFiltroMatch.NombrePabellon = objData.NombrePabellon
      }
      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {        
        let Fin = objData.FechaFin.substr(0,10)
        Fin = Fin + "T23:59:21.889Z" 
        let FechaInicio = objData.FechaInicio.substr(0,10)
        FechaInicio = FechaInicio + "T00:00:00.00Z" 
        objFiltroMatch.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      } 
      
      if (objData.Sede != null && objData.Sede != "" && objData.Sede != undefined) {
        objFiltroMatch.CodigoCentroAtencion = objData.Sede;
      }

      if (objData.search != null && objData.search != "" && objData.search != undefined) {
        query = {
          $or: [
            { IdentificacionPaciente: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { NombreCompleto: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
          ]
        }
      }  
      
      //find object
      let response = await Model.aggregate
        (
          [
            {
              $match: objFiltroMatch
            },
            {
              $match: query
            },
            { $sort: { FechaRegistro: -1 } }
          ]
        ); 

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
      let response = await Model.find(query).sort('Nombre');

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        roles: response,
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

  buscarBorrador: async ({ findObject }) => {
    try {
      //find query
      let query = {
        "IdentificacionPaciente": findObject.key,
        "Borrador": true
      };

      //find object
      let response = await Model.aggregate([
        { $match: query },
        { $unwind: "$ArrayMedicamentos" }
      ])

      // find(query).sort('Nombre');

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
      let response = await Model.insertMany([objData]);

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
        roles: response,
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
      let response = "";

      if (objData.length > 0) {
        for (let i = 0; i < objData.length; i++) {

          let objFiltro = { _id: objData[i]._id };

          //find object
          response = await Model.findOneAndUpdate(objFiltro, objData[i]);
        }
      } else {
        let objFiltro = { IdentificacionPaciente: objData.IdentificacionPaciente };
        //find object
        response = await Model.findOneAndUpdate(objFiltro, objData);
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
        roles: response,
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
        roles: response,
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

  consultarFiltros: async () => {
    try {

      let responsePabellon = await Model.aggregate([
        {
          $match: {}
        },
        {
          $group:
          {
            _id: "$CodigoPabellon",
            Nombre: { $first: "$NombrePabellon" }
          }
        },
        {
          $project:
          {
            _id: { $ifNull: ["$_id", "SIN PABELLON"] },
            Nombre: { $ifNull: ["$Nombre", "Sin Pabellon"] }
          }
        }
      ])
      let responseUnidad = await Model.aggregate([
        {
          $match: {}
        },
        {
          $group:
          {
            _id: "$CodigoUnidadFuncional",
            Nombre: { $first: "$NombreUnidadFuncional" }
          }
        },
        {
          $project:
          {
            _id: { $ifNull: ["$_id", "SIN PABELLON"] },
            Nombre: { $ifNull: ["$Nombre", "Sin UnidadFuncional"] }
          }
        }
      ])
      let responseMedico = await Model.aggregate([
        {
          $match: {}
        },
        {
          $group:
          {
            _id: "$NombreUsuario",
            Nombre: { $first: "$NombreUsuario" }
          }
        },
        {
          $project:
          {
            _id: { $ifNull: ["$_id", "N.A"] },
            Nombre: { $ifNull: ["$Nombre", "N.A"] }
          }
        }
      ])

      let responsePacientes = await Model.aggregate([
        {
          $match: {}
        },
        {
          $group:
          {
            _id: "$IdentificacionPaciente",
            Nombre: { $first: "$NombreCompleto" }
          }
        },
        {
          $project:
          {
            _id: { $ifNull: ["$_id", "N.A"] },
            Nombre: { $ifNull: ["$Nombre", "N.A"] }
          }
        }
      ])
      let response = { Pabellon: responsePabellon, UnidadFuncional: responseUnidad, Medico: responseMedico, Pacientes: responsePacientes }
      //set values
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
