const constants = require('../../constants');
const Model = require('../../models/prescripciones');
const ModelDispensaciones = require('../../models/dispensaciones');
const ModelLogs = require('../../models/prescripcioneslogs');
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

      if (objData.IdPrescripcion != null && objData.IdPrescripcion != "") {
        objFiltroMatch.IdPrescripcion = objData.IdPrescripcion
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
            , IdentificacionPaciente: "$IdentificacionPaciente"
            , TipoDocumento:  "$TipoDocumento"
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
            , CodigoCentroAtencion: "$CodigoCentroAtencion"
            , NombreCentroAtencion: "$NombreCentroAtencion"
            , NoPos: "$NoPos"
            , Pedido24horas: "$Pedido24horas"
            , Aprovechamiento: "$Aprovechamiento"
            , InconsistenciaDispensacion: "$InconsistenciaDispensacion"
            , FechaInconsistencia: "$FechaInconsistencia"
            , UsuarioInconsistencia: "$UsuarioInconsistencia"
            , IdentificacionUsuarioInconsistencia: "$IdentificacionUsuarioInconsistencia"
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

  ActualizarUnidad: async (objData) => {
    try {

      let status, failure_code, failure_message;

      let objFiltro = { IdPrescripcion: objData.IdPrescripcion };
      let nombre = '';
      let codigo = '';
      if(objData.unidad.value){
        codigo = objData.unidad.value;
      }
      if(objData.unidad.label){
        nombre = objData.unidad.label
      }
      
      //find object
      let response = await Model.findOneAndUpdate(objFiltro, {CodigoUnidadFuncional: codigo, NombreUnidadFuncional: nombre});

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

  eliminarPorId: async (objRol) => {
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

  eliminarPorAdmision: async (Admision) => {
    try {
      let status, failure_code, failure_message;

      let objFiltro = { Caso: Admision };
      let estado = "";
      // Buscar las prescripciones antes de eliminarlas
      let prescripcionesAArchivar = await Model.find(objFiltro).lean();

      // Eliminar las prescripciones
      let response = await Model.deleteMany(objFiltro);

      // Si la eliminación fue exitosa y había registros, archivarlos en logs
      if (prescripcionesAArchivar != null && prescripcionesAArchivar.length > 0) {
        estado = 'Exitoso';
        const logsAInsertar = prescripcionesAArchivar.map(p => {
          const { _id, __v, ...resto } = p;
          return {
            ...resto,
            FechaEliminacion: new Date(),
            MotivoEliminacion: "ELIMINACION POR ADMISION",
            UsuarioEliminacion: "SISTEMA"
          };
        });
        await ModelLogs.insertMany(logsAInsertar);
      }else{
        estado = 'Exitoso';
      }

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        estado: estado,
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

      if (objData.Medicamento != null && objData.Medicamento != "") {
        objFiltroMatch.Generico = objData.Medicamento
      }
      if (objData.InconsistenciaDispensacion === true) {
        objFiltroMatch.InconsistenciaDispensacion = true
      }

      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin.substr(0, 10)
        Fin = Fin + "T23:59:06.599Z"
        let FechaInicio = objData.FechaInicio.substr(0, 10)
        FechaInicio = FechaInicio + "T00:00:00.00Z"
        objFiltroMatch.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }

      if (objData.Sede != null && objData.Sede != "" && objData.Sede != undefined) {
        objFiltroMatch.CodigoCentroAtencion = objData.Sede;
      }

      if (objData.search != null && objData.search != "" && objData.search != undefined) {
        query = {
          $or: [
            { Identificacion: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { NombrePaciente: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }, 
            { Generico: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { Posologia: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { NombreAdministradora: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { UnidadFuncional: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { Caso: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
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
              $group:
              {
                _id: "$IdPaciente"
                , NombrePaciente: { $first: { $concat: ["$Nom1Paciente", " ", "$Nom2Paciente", " ", "$APe1Paciente", " ", "$Ape2Paciente"] } }
                , TipoID: { $first: "$TipoID" }
                , Identificacion: { $first: "$IdentificacionPaciente" }
                , IdPaciente: { $first: "$IdPaciente" }
                , NombreCama: { $first: "$NombreCama" }
                , FechaNacimiento: { $first: "$FechaNacimiento" }
                , FechaRegistro: { $last: "$FechaRegistro" }
                , UnidadFuncional: { $last: "$NombreUnidadFuncional" }
                , Generico: { $last: "$Generico" }
                , NombreAdministradora: { $last: "$NombreAdministradora" }
                , CodigoUnidadFuncional: { $last: "$CodigoUnidadFuncional" }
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
            {
              $match: query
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

      let responseMedicamentos = await Model.aggregate([
        {
          $match: { Generico: { $exists: true, $nin: [null, ""] } }
        },
        {
          $group: {
            _id: "$Generico",
            Nombre: { $first: "$Generico" }
          }
        }
      ])
      let response = { Pabellon: responsePabellon, UnidadFuncional: responseUnidad, Medico: responseMedico, Pacientes: responsePacientes, Medicamentos: responseMedicamentos }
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
            NombreUsuario: "$NombreUsuario",
            TipoDocumento: "$TipoID",
            Medicamento: "$Generico",  
            CodigoServicio: "$CodigoServicio",
            Cantidad: "$Cantidad", 
            Pendiente:"$Pendiente",
            Entregado: "$Entregado",
            Estado: "Pendiente",

          }
        }
      ]) 
      if (objData.EstadoArchivadas) {
        let responselogs = await ModelLogs.aggregate([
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
              NombreUsuario: "$NombreUsuario",
              TipoDocumento: "$TipoID",
              Medicamento: "$Generico",  
              CodigoServicio: "$CodigoServicio",
              Cantidad: "$Cantidad", 
              Pendiente:"$Pendiente",
              Entregado: "$Entregado",
              Estado: "Archivado", 
            }
          }
        ]) 
        for (const iterator of responselogs) {
          response.push(iterator)
        }
       
      }
      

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

  informeGlobal: async (objData) => {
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
            NombreUsuario: "$NombreUsuario",
            TipoDocumento: "$TipoID",
            Medicamento: "$Generico",  
            CodigoServicio: "$CodigoServicio",
            Cantidad: "$Cantidad",  
            Estado: "Pendiente",

          }
        }
      ])  
        let responselogs = await ModelLogs.aggregate([
          { $match: {"MotivoEliminacion": { "$ne": "DOBLE PRESCRIPCION" }} },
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
              NombreUsuario: "$NombreUsuario",
              TipoDocumento: "$TipoID",
              Medicamento: "$Generico",  
              CodigoServicio: "$CodigoServicio",
              Cantidad: "$Cantidad",  
              Estado: "Archivado",  
            }
          }
        ]) 
        for (const iterator of responselogs) {
          response.push(iterator)
        } 

        //find object
      let responseDispensado = await ModelDispensaciones.aggregate([
        { $match: query },
        {
          $unwind: "$ArrayMedicamentos"
        },
        {
          $unwind: "$ArrayMedicamentos.Productos"
        },
        {
          $project: {
            _id: "$_id",
            FechaRegistro: "$FechaRegistro",
            Paciente: "$NombreCompleto",
            IdentificacionPaciente: "$IdentificacionPaciente", 
            UnidadFuncional: "$UnidadFuncional", 
            CodigoPrescripcion: "$ArrayMedicamentos.CodigoPrescripcion",
            CentroAtencion: "$NombreCentroAtencion",
            Caso: "$Caso",
            Plan: "$Plan",
            NombreAdministradora: "$Erp", 
            TipoDocumento: "$TipoDocumento",
            Medicamento: "$ArrayMedicamentos.Generico",   
            Cantidad: "$ArrayMedicamentos.Productos.Cantidad", 
            NombreUsuario: "$ArrayMedicamentos.NombreUsuario",
            CodigoServicio: "$ArrayMedicamentos.CodigoServicio", 
            UnidadFuncional: "$UnidadFuncional",
            Estado: "Dispensado"
          }
        }
      ])
      
      for (const iterator of responseDispensado) {
        response.push(iterator)
      } 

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

  informeAuditoria: async (objData) => {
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
          $project: {
            _id: "$Generico",
            FechaRegistro: "$FechaRegistro",
            NombrePaciente: { $concat: ["$IdentificacionPaciente", " - ", "$Nom1Paciente", " ", "$Nom2Paciente", " ", "$APe1Paciente", " ", "$Ape2Paciente"] } ,
            IdentificacionPaciente: "$IdentificacionPaciente", 
            UnidadFuncional: "$NombreUnidadFuncional",
            NombreAdministradora: "$NombreAdministradora",
            CentroAtencion: "$NombreCentroAtencion",
            Caso: "$Caso",
            Plan: "$NombrePlan",
            CodigoPrescripcion: "$CodigoPrescripcion",
            NombreUsuario: "$NombreUsuario",
            TipoDocumento: "$TipoID",
            Medicamento: "$Generico",  
            CodigoServicio: "$CodigoServicio",
            Cantidad: { $sum: { $ifNull: ["$Cantidad", 0] } },
            Estado: "Pendiente",
            totalPendientesPorDispensar: {
              $cond: [
                { $eq: ["$InconsistenciaDispensacion", true] },
                { $ifNull: ["$Pendiente", 0] },
                0
              ]
            }
          }
        }
      ])  

        let responselogs = await ModelLogs.aggregate([
          { $match: {"MotivoEliminacion": { "$ne": "DOBLE PRESCRIPCION" }} },
          { $match: query },
          {
            $project: {
              _id: "$Generico",
              FechaRegistro: "$FechaRegistro",
              NombrePaciente: { $concat: ["$Nom1Paciente", " ", "$Nom2Paciente", " ", "$APe1Paciente", " ", "$Ape2Paciente"] } ,
              IdentificacionPaciente: "$IdentificacionPaciente", 
              UnidadFuncional: "$NombreUnidadFuncional",
              NombreAdministradora: "$NombreAdministradora",
              CentroAtencion: "$NombreCentroAtencion",
              Caso: "$Caso",
              Plan: "$NombrePlan",
              CodigoPrescripcion: "$CodigoPrescripcion",
              NombreUsuario: "$NombreUsuario",
              TipoDocumento: "$TipoID",
              Medicamento: "$Generico",  
              CodigoServicio: "$CodigoServicio",
              Cantidad: { $sum: { $ifNull: ["$Cantidad", 0] } },
              Estado: "Archivado",  
              totalPendientesPorDispensar: {
                $cond: [
                  { $eq: ["$InconsistenciaDispensacion", true] },
                  { $ifNull: ["$Cantidad", 0] },
                  0
                ]
              }
            }
          }
        ]) 
        for (const iterator of responselogs) {
          response.push(iterator)
        } 

        if(objData.CodigoBodega != null && objData.CodigoBodega != "" && objData.CodigoBodega != undefined){
          query.CodigoBodegaUsuario = objData.CodigoBodega
        }

        //find object
      let responseDispensado = await ModelDispensaciones.aggregate([
        { $match: query },
        {
          $unwind: "$ArrayMedicamentos"
        },
        {
          $unwind: "$ArrayMedicamentos.Productos"
        },
        {
          $project: {
            _id: "$ArrayMedicamentos.Generico",
            FechaRegistro: "$FechaRegistro",
            Paciente: "$NombreCompleto",
            IdentificacionPaciente: "$IdentificacionPaciente", 
            UnidadFuncional: "$UnidadFuncional", 
            CodigoPrescripcion: "$ArrayMedicamentos.CodigoPrescripcion",
            CentroAtencion: "$NombreCentroAtencion",
            Caso: "$Caso",
            Plan: "$Plan",
            NombreAdministradora: "$Erp", 
            TipoDocumento: "$TipoDocumento",
            Medicamento: "$ArrayMedicamentos.Generico",    
            Cantidad: { $sum: { $ifNull: ["$ArrayMedicamentos.Productos.Cantidad", 0] } },
            Aprovechamiento: { $sum: { $ifNull: ["$ArrayMedicamentos.Aprovechamiento", 0] } },
            NombreUsuario: "$ArrayMedicamentos.NombreUsuario",
            CodigoServicio: "$ArrayMedicamentos.CodigoServicio", 
            UnidadFuncional: "$UnidadFuncional",
            Estado: "Dispensado"
          }
        }
      ])
      
      for (const iterator of responseDispensado) {
        response.push(iterator)
      } 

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

  archivarPrescripcionesVencidas: async (options = {}) => {
    try {
      const hours = Number(options.hours) || 48;
      const batchSize = Number(options.batchSize) || 500;
      const now = options.now ? new Date(options.now) : new Date();
      // Las fechas en BD están guardadas como hora local Colombia (UTC-5) sin offset.
      // Se resta el offset para no archivar prescripciones que aún no cumplen las horas reales.
      const timezoneOffsetMs = 5 * 60 * 60 * 1000; // UTC-5 Colombia
      const cutoffDate = new Date(now.getTime() - (hours * 60 * 60 * 1000) - timezoneOffsetMs);
      const usuarioEliminacion = options.usuarioEliminacion || 'SCHEDULER';
      const motivoEliminacion = options.motivoEliminacion || 'ARCHIVO AUTOMATICO > 48 HORAS';
      const objetivo = options.objetivo || 'ARCHIVO_AUTOMATICO';

      const documentos = await Model.find({
        FechaRegistro: { $lt: cutoffDate },
        InconsistenciaDispensacion: { $ne: true }
      })
        .sort({ FechaRegistro: 1 })
        .limit(batchSize)
        .lean();

      if (!documentos.length) {
        return {
          status: constants.SUCCEEDED_MESSAGE,
          datos: {
            processedCount: 0,
            archivedCount: 0,
            deletedCount: 0,
            cutoffDate,
          },
        };
      }

      const documentosArchivados = documentos.map(documento => ({
        ...documento,
        UsuarioEliminacion: documento.UsuarioEliminacion || usuarioEliminacion,
        FechaEliminacion: documento.FechaEliminacion || now,
        MotivoEliminacion: documento.MotivoEliminacion || motivoEliminacion,
        objetivo: documento.objetivo || objetivo,
      }));

      const operacionesLogs = documentosArchivados.map(documento => ({
        updateOne: {
          filter: { _id: documento._id },
          update: { $set: documento },
          upsert: true,
        }
      }));

      const resultadoLogs = await ModelLogs.bulkWrite(operacionesLogs, { ordered: false });
      const ids = documentos.map(documento => documento._id);
      const resultadoDelete = await Model.deleteMany({ _id: { $in: ids } });

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: {
          processedCount: documentos.length,
          archivedCount: (resultadoLogs.upsertedCount || 0) + (resultadoLogs.modifiedCount || 0),
          deletedCount: resultadoDelete.deletedCount || 0,
          cutoffDate,
        },
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  obtenerResumenMesActual: async () => {
    try {
      const now = new Date();
      const inicioMesActual = new Date(now.getFullYear(), now.getMonth(), 1);

      const response = await Model.aggregate([
        {
          $match: {
            FechaRegistro: { $gte: inicioMesActual, $lte: now }
          }
        },
        {
          $group: {
            _id: null,
            solicitadas: { $sum: 1 },
            dispensadas: { $sum: { $ifNull: ["$Entregado", 0] } },
            entregadas: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $lte: [{ $ifNull: ["$Pendiente", 0] }, 0] },
                      { $gt: [{ $ifNull: ["$Entregado", 0] }, 0] }
                    ]
                  },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]);

      const resumen = response && response.length > 0 ? response[0] : {
        solicitadas: 0,
        dispensadas: 0,
        entregadas: 0
      };

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: {
          solicitadas: resumen.solicitadas || 0,
          dispensadas: resumen.dispensadas || 0,
          entregadas: resumen.entregadas || 0,
          total: (resumen.solicitadas || 0) + (resumen.dispensadas || 0) + (resumen.entregadas || 0),
          rango: {
            desde: inicioMesActual,
            hasta: now
          }
        }
      };
    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  obtenerArchivadasUltimosSeisMeses: async () => {
    try {
      const now = new Date();
      const inicioMesActual = new Date(now.getFullYear(), now.getMonth(), 1);
      const inicioRango = new Date(inicioMesActual.getFullYear(), inicioMesActual.getMonth() - 5, 1);

      // Se usan dos ramas para aprovechar índices por campo de fecha en alto volumen.
      const response = await ModelLogs.aggregate([
        {
          $facet: {
            conFechaEliminacion: [
              {
                $match: {
                  FechaEliminacion: { $gte: inicioRango, $lte: now }
                }
              },
              {
                $group: {
                  _id: {
                    year: { $year: "$FechaEliminacion" },
                    month: { $month: "$FechaEliminacion" }
                  },
                  total: { $sum: 1 }
                }
              }
            ],
            sinFechaEliminacion: [
              {
                $match: {
                  FechaEliminacion: { $exists: false },
                  FechaRegistro: { $gte: inicioRango, $lte: now }
                }
              },
              {
                $group: {
                  _id: {
                    year: { $year: "$FechaRegistro" },
                    month: { $month: "$FechaRegistro" }
                  },
                  total: { $sum: 1 }
                }
              }
            ]
          }
        },
        {
          $project: {
            totales: { $concatArrays: ["$conFechaEliminacion", "$sinFechaEliminacion"] }
          }
        },
        {
          $unwind: "$totales"
        },
        {
          $group: {
            _id: "$totales._id",
            total: { $sum: "$totales.total" }
          }
        }
      ]).allowDiskUse(true);

      const meses = [];
      for (let i = 5; i >= 0; i--) {
        const fecha = new Date(inicioMesActual.getFullYear(), inicioMesActual.getMonth() - i, 1);
        meses.push({
          year: fecha.getFullYear(),
          month: fecha.getMonth() + 1,
          label: fecha.toLocaleString('es-CO', { month: 'long' })
        });
      }

      const data = meses.map((mes) => {
        const found = response.find(
          (item) => item._id.year === mes.year && item._id.month === mes.month
        );

        return {
          month: mes.month,
          year: mes.year,
          label: mes.label,
          total: found ? found.total : 0,
        };
      });

      const totalArchivadas = data.reduce((acc, item) => acc + item.total, 0);

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: {
          months: data,
          totalArchivadas,
          rango: {
            desde: inicioRango,
            hasta: now,
          }
        },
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
