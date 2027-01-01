const constants = require('../../constants');
const Model = require('../../models/devoluciones');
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
      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin.substr(0, 10)
        Fin = Fin + "T23:59:21.889Z"
        let FechaInicio = objData.FechaInicio.substr(0, 10)
        FechaInicio = FechaInicio + "T00:00:00.00Z"
        objFiltroMatch.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }
      if (objData.Sede != null && objData.Sede != "" && objData.Sede != undefined) {
        objFiltroMatch.CodigoCentroAtencion = objData.Sede;
      }

      if (objData.IdDevolucion != null && objData.IdDevolucion != "" && objData.IdDevolucion != undefined) {
        objFiltroMatch.IdDevolucion = objData.IdDevolucion;
      }


      //find object
      let response = await Model.aggregate([
        {
          $match: objFiltroMatch
        }
        , {
          $project: {
            FechaRegistro: "$FechaRegistro"
            , Medicamento: "$Generico"
            , Posologia: "$Posologia"
            , Cantidad: "$Cantidad"
            , Entregado: "$Entregado"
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
            , Origen: "$Origen"
            , CodigoPlan: "$CodigoPlan"
            , NombrePlan: "$NombrePlan"
            , IdPrescripcion: "$IdPrescripcion"
            , CodigoPrescripcion: "$CodigoPrescripcion"
            , IdDetallePrescripcion: "$IdDetallePrescripcion"
            , CodigoServicio: "$CodigoServicio"
            , Generico: "$Generico"
            , Caso: "$Caso"
            , CodigoUnidadFuncional: "$CodigoUnidadFuncional"
            , NombreUnidadFuncional: "$NombreUnidadFuncional"
            , NombrePaciente: { $concat: ["$Nom1Paciente", " ", "$Nom2Paciente", " ", "$APe1Paciente", " ", "$Ape2Paciente"] }
            , MovimientoEntrega: "$MovimientoEntrega"
            , Producto: "$Producto"
            , CantidadDevolver: "$CantidadDevolver"
            , Lote: "$Lote"
            , IdMovDetalle: "$IdMovDetalle"
            , Costo: "$Costo"
            , IdDevolucion: "$IdDevolucion"
            , Marca: "$Marca"
            , Codigo: "$Codigo"
            , Nombre: "$Nombre"
            , Descripcion: "$Descripcion"
            , Volumen: "$Volumen"
            , Tipo: "$Tipo"
            , CodigoCum: "$CodigoCum"
            , Equivalencia: "$Equivalencia"
            , IdMovDetalle: "$IdMovDetalle"
            , idGestionSolicitudDetalles: "$idGestionSolicitudDetalles"
            , IdGestionSolicitudes: "$IdGestionSolicitudes"
            , NoPos: "$NoPos"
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

  consultarPorAdmision: async (Admision) => {
    try {
      //find query
      let query = { Caso: Admision }
      let Respuesta = "";

      //find object
      let response = await Model.find(query);

      if (response.length > 0) {
        Respuesta = "SI"
      } else {
        Respuesta = "NO"
      }
      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: Respuesta,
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

      //find object
      let status, failure_code, failure_message;
      let response = [];
      for (let i = 0; i < objData.ArrayMedicamentos.length; i++) {
        let objFiltro = { _id: objData.ArrayMedicamentos[i]._id };
        if (objData.ArrayMedicamentos[i].Pendiente == 0) {
          response = await Model.findOneAndRemove(objFiltro, objData);
        } else {
          let objDataUpDate = {}
          objDataUpDate.CantidadDevolver = objData.ArrayMedicamentos[i].Pendiente;
          response = await Model.findOneAndUpdate(objFiltro, objDataUpDate);
        }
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
      // if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
      //   let Fin = objData.FechaFin.substr(0, 10)
      //   Fin = Fin + "T23:59:21.889Z"
      //   let FechaInicio = objData.FechaInicio.substr(0, 10)
      //   FechaInicio = FechaInicio + "T00:00:00.00Z"
      //   objFiltroMatch.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      // }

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
            { NombreAdministradora: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { NombreUnidadFuncional: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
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
                , FechaNacimiento: { $first: "$FechaNacimiento" }
                , Sexo: { $first: "$Sexo" }
                , TotalProductos: { $sum: 1 }
                // datos de la devolucion mas reciente del paciente ($max compara primero FechaRegistro)
                , Ultima: {
                  $max: {
                    FechaRegistro: "$FechaRegistro"
                    , NombreCama: "$NombreCama"
                    , UnidadFuncional: "$NombreUnidadFuncional"
                    , CodigoUnidadFuncional: "$CodigoUnidadFuncional"
                    , CodigoAdministradora: "$CodigoAdministradora"
                    , CodigoCentroAtencion: "$CodigoCentroAtencion"
                    , CodigoPlan: "$CodigoPlan"
                    , NombrePlan: "$NombrePlan"
                    , Caso: "$Caso"
                    , NombreCentroAtencion: "$NombreCentroAtencion"
                    , NombreUsuario: "$NombreUsuario"
                  }
                }
              }
            },
            { $replaceRoot: { newRoot: { $mergeObjects: ["$$ROOT", "$Ultima"] } } },
            { $project: { Ultima: 0 } },
            // se escogen los 100 mas recientes y se muestran con lo ultimo al final
            { $sort: { FechaRegistro: -1, _id: 1 } },
            { $limit: 100 },
            { $sort: { FechaRegistro: 1, _id: 1 } }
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
      let objFiltroMatch = new Object({ FechaRegistro: { $gt: new Date("2025-03-01T00:00:00.000Z") } });

      if (objData.IdentificacionPaciente != null && objData.IdentificacionPaciente != "") {
        objFiltroMatch.IdentificacionPaciente = objData.IdentificacionPaciente
      }

      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin.substr(0, 10)
        Fin = Fin + "T23:59:21.889Z"
        let FechaInicio = objData.FechaInicio.substr(0, 10)
        FechaInicio = FechaInicio + "T00:00:00.00Z"
        objFiltroMatch.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }

      if (objData.Sede != null && objData.Sede != "" && objData.Sede != undefined) {
        objFiltroMatch.CodigoCentroAtencion = objData.Sede;
      }


      let response = await Model.aggregate([
        {
          $match: objFiltroMatch
        },
        {
          $lookup: {
            from: "farmacia_dispensaciones",
            let: {
              movEntrega: "$MovimientoEntrega",
              identificacion: "$IdentificacionPaciente"
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: ["$IdentificacionPaciente", "$$identificacion"]
                  },
                  FechaRegistro: { $gt: new Date("2025-03-01T00:00:00.000Z") }
                }
              },
              { $unwind: "$ArrayMedicamentos" },
              { $unwind: "$ArrayMedicamentos.Productos" },
              {
                $match: {
                  $expr: {
                    $eq: ["$ArrayMedicamentos.Productos.CodigoEntrega", "$$movEntrega"]
                  }
                }
              }
            ],
            as: "dataDispensacion"
          }
        },
        { $unwind: "$dataDispensacion" },
        { $unwind: "$dataDispensacion.ArrayMedicamentos" },
        { $unwind: "$dataDispensacion.ArrayMedicamentos.Productos" },
        {
          $match: {
            $expr: {
              $eq: [
                "$dataDispensacion.ArrayMedicamentos.Productos.CodigoEntrega",
                "$MovimientoEntrega"
              ]
            }
          }
        },
        {
          $project: {
            CodigoSios: "$CodigoServicio",
            nombreProducto: "$Generico",
            CantidadDevolver: "$CantidadDevolver",
            IdentificacionPaciente: "$IdentificacionPaciente",
            Paciente: {
              $concat: [
                { $ifNull: ["$Nom1Paciente", ""] },
                " ",
                { $ifNull: ["$Nom2Paciente", ""] },
                " ",
                { $ifNull: ["$APe1Paciente", ""] },
                " ",
                { $ifNull: ["$APe2Paciente", ""] }
              ]
            }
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

  obtenerResumenUltimosTresMeses: async () => {
    try {
      const now = new Date();
      const inicioMesActual = new Date(now.getFullYear(), now.getMonth(), 1);
      const inicioRango = new Date(inicioMesActual.getFullYear(), inicioMesActual.getMonth() - 2, 1);

      const response = await Model.aggregate([
        {
          $match: {
            FechaRegistro: { $gte: inicioRango, $lte: now }
          }
        },
        {
          $project: {
            year: { $year: "$FechaRegistro" },
            month: { $month: "$FechaRegistro" },
            solicitadas: { $literal: 1 },
            confirmadas: {
              $cond: [
                { $lte: [{ $ifNull: ["$Pendiente", 0] }, 0] },
                1,
                0
              ]
            },
            pendientes: {
              $cond: [
                { $gt: [{ $ifNull: ["$Pendiente", 0] }, 0] },
                1,
                0
              ]
            }
          }
        },
        {
          $group: {
            _id: {
              year: "$year",
              month: "$month"
            },
            solicitadas: { $sum: "$solicitadas" },
            confirmadas: { $sum: "$confirmadas" },
            pendientes: { $sum: "$pendientes" }
          }
        }
      ]).allowDiskUse(true);

      const meses = [];
      for (let i = 2; i >= 0; i--) {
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
          solicitadas: found ? found.solicitadas : 0,
          confirmadas: found ? found.confirmadas : 0,
          pendientes: found ? found.pendientes : 0
        };
      });

      const totales = data.reduce((acc, item) => {
        acc.solicitadas += item.solicitadas;
        acc.confirmadas += item.confirmadas;
        acc.pendientes += item.pendientes;
        return acc;
      }, { solicitadas: 0, confirmadas: 0, pendientes: 0 });

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: {
          months: data,
          totales,
          rango: {
            desde: inicioRango,
            hasta: now
          }
        },
        failure_code: null,
        failure_message: null,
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
