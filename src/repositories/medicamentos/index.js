const constants = require('../../constants');
const Model = require('../../models/medicamentos');
const uuidv1 = require('uuid/v1');
const mongo = require('mongodb');

const v1options = {
  node: [0x01, 0x23, 0x45, 0x67, 0x89, 0xab],
  clockseq: 0x1234,
  msecs: new Date().getTime(),
  nsecs: 5678
};

uuidv1(v1options);

const repo = {

  listar: async (findObject) => {
    try {
      //find query
      // let query = {"Empresa": new mongo.ObjectID(idEmpresa)};
      let query = {};
      if (findObject.search) {
        query = {
          $or: [{ CodMed: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }, { Forma: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }
            , { Nombre: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }, { Descripcion: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }
            , { Grupo: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }]
        }

      }
      let iCountTotal = await Model.find({}).estimatedDocumentCount();
      let iCountTotalFiltrado = await Model.countDocuments(query);
      //find object
      let response = await Model.find(query).sort({ 'Descripcion': 1 }).skip(Number(findObject.start) > 0 ? Number(findObject.start) : 0).limit(Number(findObject.length));
      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        recordsTotal: iCountTotal,
        recordsFiltered: iCountTotalFiltrado,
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

  informe: async ({ findObject }) => {
    try {
      //find query
      let query = {};
      // query[findObject.key] = findObject.value;

      //find object
      let response = await Model.aggregate([
        {
          $match: {}
        },
        {
          $unwind: "$Productos"
        }, {
          $project: {
            _id: "$_id",
            CodigoSIOS: "$CodMed",
            NombreSIOS: "$Descripcion",
            NombreZeus: "$Productos.Nombre",
            CodigoZeus: "$Productos.Codigo"
          }
        }])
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

  insertar: async (objRol) => {
    try {

      let status, failure_code, failure_message;

      //find object
      let response = []
      let duplicado = false
      let responseCodMed = await Model.find({ CodMed: objRol.CodMed });
      if (responseCodMed.length > 0) {
        duplicado = true;
      } else {
        response = await Model.insertMany([objRol]);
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
        duplicado: duplicado,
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

  actualizar: async (objRol) => {
    try {

      let status, failure_code, failure_message;

      let objFiltro = { _id: objRol._id };

      //find object
      let response = await Model.findOneAndUpdate(objFiltro, objRol);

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
        roles: [response],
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

  eliminar: async (objRol) => {
    try {

      let status, failure_code, failure_message;

      let objFiltro = { _id: objRol._id };

      //find object
      let response = await Model.findOneAndRemove(objFiltro, objRol);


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

  agruparPacientes: async (objData) => {
    try {
      //find query
      let objFiltroMatch = new Object();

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
        let Fin = objData.FechaFin.substr(0, 10)
        Fin = Fin + "T23:59:06.599Z"
        objFiltroMatch.FechaRegistro = { $gte: new Date(objData.FechaInicio), $lte: new Date(Fin) };
      }

      let response = await Model.aggregate
        (
          [
            {
              $match: objFiltroMatch
            },
            {
              $group:
              {
                _id: "$IdPaciente"
                , NombrePaciente: { $first: { $concat: ["$Nom1Paciente", " ", "$Nom2Paciente", " ", "$APe1Paciente", " ", "$Ape2Paciente"] } }
                , TipoID: { $first: "$TipoID" }
                , Identificacion: { $first: "$IdentificacionPaciente" }
                , NombreCama: { $first: "$NombreCama" }
                , FechaNacimiento: { $first: "$FechaNacimiento" }
                , FechaRegistro: { $first: "$FechaRegistro" }
                , UnidadFuncional: { $first: "$NombreUnidadFuncional" }
                , Sexo: { $first: "$Sexo" }
                , Origen: { $first: "$Origen" }
                , NombreUsuario: { $first: "$NombreUsuario" }
                , TotalProductos: { $sum: 1 }
              }
            }
          ]).limit(50);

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

  consultar: async ({ findObject }) => {
    try {

      //find query

      // let query = { "Empresa": new mongo.ObjectID(findObject.IdEmpresa) };
      let query = {};
      if (findObject.search) {
        query = {
          $or: [{ CodMed: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }, { Forma: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }
            , { Nombre: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }, { Descripcion: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }
            , { Grupo: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }]
        }

      }

      //find object
      let response = await Model.aggregate(
        [
          // { $match: query }
          { $match: query }
          , { $sort: { 'CodMed': 1 } }
        ]
      );

      // .find(query,{ $or: [ { quantity: { $lt: 20 } }, { price: 10 } ] } ).sort({ 'NombreCompleto': 1 }).skip(Number(findObject.start) > 0 ? Number(findObject.start) : 0).limit(Number(findObject.length));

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
        failure_message: e2.message
      };
    }
  },
  listarPorCodMed: async (objData) => {
    try {
      //find query
      let objFiltroMatch = new Object();
      let response = await Model.aggregate(
        [
          {
            $match: { CodMed: objData.key }
          }, {
            $project:
            {
              _id: "$_id",
              Productos: "$Productos"
            }
          }
        ])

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

}; module.exports = repo;
