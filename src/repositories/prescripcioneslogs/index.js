const constants = require('../../constants');
const Model = require('../../models/prescripcioneslogs');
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

  consultar: async (filtros) => {
    try {
      const query = {};
      const campos = {
        UnidadFuncional: 'CodigoUnidadFuncional',
        Administradora: 'CodigoAdministradora',
        Plan: 'CodigoPlan',
        CentroAtencion: 'CodigoCentroAtencion',
        Modulo: 'CodigoModulo',
        UsuarioEliminacion: 'UsuarioEliminacion',
        MotivoEliminacion: 'MotivoEliminacion',
        InconsistenciaDispensacion: 'InconsistenciaDispensacion'
      };
      
      for (const campo of Object.keys(campos)) {
        if (filtros[campo] !== undefined) {
          query[campos[campo]] = filtros[campo];
        }
      }
      if (filtros.FechaInicio) {
        query.FechaRegistro = { $gte: filtros.FechaInicio, $lte: filtros.FechaFin };
      }
      if (filtros.cursor) {
        query._id = { $lt: filtros.cursor };
      }

      const tamanoPagina = filtros.tamanoPagina || 100;
      const datos = await Model.find(query).sort({ _id: -1 }).limit(tamanoPagina + 1).lean().exec();
      const hayMas = datos.length > tamanoPagina;
      if (hayMas) {
        datos.pop();
      }
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos,
        paginacion: {
          tamanoPagina,
          hayMas,
          siguienteCursor: hayMas ? String(datos[datos.length - 1]._id) : null
        }
      };
    } catch (error) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: error.code,
        failure_message: error.message
      };
    }
  },

  listarPorPacientes: async (objData) => {
    try {
      //find query

      let objFiltroMatch = new Object();
      objFiltroMatch.IdPaciente = objData.IdPaciente;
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

      

      if (objData.Sede != null && objData.Sede != "" && objData.Sede != undefined) {
        objFiltroMatch.CodigoCentroAtencion = objData.Sede;
      }

      
      //find object
      let response = await Model.aggregate([
        {
          $match: objFiltroMatch
        }
        , {
          $project: {
            FechaRegistro: "$FechaRegistro"
            , FechaPrescripcion: "$FechaPrescripcion"
            , Medicamento: "$Generico"
            , Posologia: "$Posologia"
            , Cantidad: "$Cantidad"
            , Pendiente: "$Pendiente"
            , IdPaciente: "$IdPaciente"
            , Identificacion: "$IdentificacionPaciente"
            , UnidadFuncional: "$NombreUnidadFuncional"
            , NombrePabellon: "$NombrePabellon"
            , NombreCama: "$NombreCama"
            , NombrePiso: "$NombrePiso"
            , NombreAdministradora: "$NombreAdministradora"
            , NombreUsuario: "$NombreUsuario"
            , IdentificacionUsuario: "$IdentificacionUsuario"
            , CodigoModulo: "$CodigoModulo"
            , NombreModulo: "$NombreModulo"
            , Origen: "$Origen"
            , CodigoPlan: "$CodigoPlan"
            , NombrePlan: "$NombrePlan"
            , IdPrescripcion: "$IdPrescripcion"
            , CodigoPrescripcion: "$CodigoPrescripcion"
            , IdDetallePrescripcion: "$IdDetallePrescripcion"
            , CodigoServicio: "$CodigoServicio"
            , Generico: "$Generico"
            , Caso: "$Caso"
            , CantidadUnidadEquivalente: "$CantidadUnidadEquivalente"
            , Concentracion: "$Concentracion"
            , CodigoUnidadFuncional: "$CodigoUnidadFuncional"
            , NombreUnidadFuncional: "$NombreUnidadFuncional"
            , NombreCompleto: { $concat: ["$Nom1Paciente", " ", "$Nom2Paciente", " ", "$APe1Paciente", " ", "$Ape2Paciente"] }
          }
        },
        { $sort: { FechaRegistro: -1 } }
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

      let objFiltro = { _id: objData._id };

      //find object
      let response = await Model.findOneAndUpdate(objFiltro, objData);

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
      let response = ""
      for (let i = 0; i < objData.ArrayMedicamentos.length; i++) {

        if (objData.ArrayMedicamentos[i].Productos) {

          if (objData.ArrayMedicamentos[i].Productos.length > 0) {
            let objFiltro = { IdentificacionPaciente: objData.ArrayMedicamentos[i].Identificacion, IdDetallePrescripcion: objData.ArrayMedicamentos[i].IdDetallePrescripcion };
            if (objData.ArrayMedicamentos[i].Pendiente == 0) {
              response = await Model.findOneAndRemove(objFiltro, objData);
            } else {
              let objDataUpDate = {}
              objDataUpDate.Cantidad = objData.ArrayMedicamentos[i].Pendiente;
              response = await Model.findOneAndUpdate(objFiltro, objDataUpDate);

            }

          }
        }

      }

      //find object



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
  eliminarPorAdmision: async (Admision) => {
    try {
      let status, failure_code, failure_message;

      let objFiltro = { Caso: Admision };

      //find object
      let response = await Model.deleteMany(objFiltro);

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
  agruparPacientes: async (objData) => {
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
        Fin = Fin + "T23:59:06.599Z" 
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
            { Nom1Paciente: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { Nom2Paciente: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { APe1Paciente: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { Ape2Paciente: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { Generico: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { Posologia: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { NombreAdministradora: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { NombreUnidadFuncional: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { TipoID: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }
          ]
        }
      }
       
      
      let response = await Model.aggregate
        (
          [
            {
              $match: objFiltroMatch
            },
            {
              $match: query
            },
            {
              $group:
              {
                _id: "$IdPaciente"
                , NombrePaciente: { $first: { $concat: ["$Nom1Paciente", " ", "$Nom2Paciente", " ", "$APe1Paciente", " ", "$Ape2Paciente"] } }
                , TipoID: { $first: "$TipoID" }
                , Identificacion: { $first: "$IdentificacionPaciente" }
                , IdPaciente: { $first: "$IdPaciente" }
                , NombreCama: { $first: "$NombreCama" }
                , FechaNacimiento: { $first: "$FechaNacimiento" }
                , FechaRegistro: { $first: "$FechaRegistro" }
                , UnidadFuncional: { $first: "$NombreUnidadFuncional" }
                , CodigoUnidadFuncional: { $first: "$CodigoUnidadFuncional" }
                , Sexo: { $first: "$Sexo" }
                , CodigoAdministradora: { $first: "$CodigoAdministradora" }
                , CodigoCentroAtencion: { $first: "$CodigoCentroAtencion" }
                , CodigoPlan: { $first: "$CodigoPlan" }
                , NombrePlan: { $first: "$NombrePlan" }
                , Caso: { $first: "$Caso" }
                , NombreCentroAtencion: { $first: "$NombreCentroAtencion" }
                , NombreUsuario: { $first: "$NombreUsuario" }
                , TotalProductos: { $sum: 1 }
              }
            },
            { $sort: { FechaRegistro: -1 } }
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
            Nombre: { $first: { $concat: ["$Nom1Paciente", " ", "$Nom2Paciente", " ", "$APe1Paciente", " ", "$Ape2Paciente"] } }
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
  },

  informe: async (objData) => {
    try {
      //find query
      let query = {};

      
      if (objData.InconsistenciaDispensacion === true) {
        query.InconsistenciaDispensacion = true;
      }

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
      if (objData.UnidadFuncional) {
        query.CodigoUnidadFuncional = objData.UnidadFuncional;
      }
      if (objData.IdentificacionPaciente) {
        query.IdentificacionPaciente = objData.IdentificacionPaciente;
      }
      

      //find object
      let response = await Model.aggregate([
        { $match: query },
        {
          $project: {
            _id: "$_id",
            FechaRegistro: "$FechaRegistro",
            NombrePaciente: { $concat: ["$Nom1Paciente", " ", "$Nom2Paciente", " ", "$APe1Paciente", " ", "$Ape2Paciente"] } ,
            IdentificacionPaciente: "$IdentificacionPaciente", 
            UnidadFuncional: "$NombreUnidadFuncional",
            NombreAdministradora: "$NombreAdministradora",
            CentroAtencion: "$NombreCentroAtencion",
            Caso: "$Caso",
            Plan: "$NombrePlan",
            CodigoPrescripcion: "$CodigoPrescripcion",
            UsuarioEliminacion: "$UsuarioEliminacion",
            TipoDocumento: "$TipoID",
            Medicamento: "$Generico",  
            CodigoServicio: "$CodigoServicio",
            Cantidad: "$Cantidad", 
            Pendiente:"$Pendiente",
            Entregado: "$Entregado",
            MotivoEliminacion: "$MotivoEliminacion",
            InconsistenciaDispensacion: "$InconsistenciaDispensacion",
            FechaInconsistencia: "$FechaInconsistencia",
            UsuarioInconsistencia: "$UsuarioInconsistencia",
            IdentificacionUsuarioInconsistencia: "$IdentificacionUsuarioInconsistencia"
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
  }


}; module.exports = repo;
