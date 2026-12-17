const express = require('express');
const { required } = require('joi');
const router = express.Router();

module.exports = () => {
    //index
    const indexRouter = express.Router();
    indexRouter.get('/', (req, res) => {
        res.status(200).json({ response: 'Mongo API is working properly.' });
    });

    const requestsRouter = express.Router();
    const empresasController = require('./controllers/empresas');
    const usuariosController = require('./controllers/usuarios');
    const configuracionesController = require('./controllers/configuraciones');
    const solicitudes_requisicionesController = require('./controllers/solicitudes_requisiciones');
    const rolesController = require('./controllers/roles');
    const interfacesController = require('./controllers/interfaces');
    const softwaresController = require('./controllers/softwares');
    const empresa_sedesController = require('./controllers/empresa_sedes');
    const empresa_unidadesController = require('./controllers/empresa_unidades');
    const prescripcionesController = require('./controllers/prescripciones');
    const dispensacionesController = require('./controllers/dispensaciones');
    const dispensaciones_requisicionesController = require('./controllers/dispensaciones_requisiciones');
    const medicamentosController = require('./controllers/medicamentos');
    const consecutivosController = require('./controllers/consecutivos');
    const devolucionesController = require('./controllers/devoluciones');
    const recepcionesController = require('./controllers/recepciones')
    const farmacia_devolucionesController = require('./controllers/farmacia_devoluciones')
    const recepcionesrequisicionesrecibidas_Controller = require('./controllers/recepcionesrequisicionesrecibidas')
    const solicitudes_devolucionesController = require('./controllers/solicitudes_devoluciones')
    const devoluciones_aprovechamiento_confirmadasController = require('./controllers/devoluciones_aprovechamiento_confirmadas')
    const motivo_devolucionesController = require('./controllers/motivo_devoluciones')
    const solicitudescirugiasController = require('./controllers/solicitudescirugias')
    const cirugiaseguimientosController = require('./controllers/cirugiaseguimientos')
    const seguimientosalmacenamientosController = require('./controllers/seguimientosalmacenamientos')
    const serviciosseguimientoController = require('./controllers/serviciosseguimiento')
    const divisionPoliticaController = require('./controllers/divisionPolitica');
    const prescripcionesLogsController = require('./controllers/prescripcioneslogs');
    const homologacionBodegasPorSedesController = require('./controllers/homologacionBodegasPorSedes');
    const conciliacionMedicamentosController = require('./controllers/conciliacion_medicamentos')

    //empresas
    requestsRouter.get('/empresas/:key/:value', empresasController.buscar);
    requestsRouter.post('/empresas/actualizar', empresasController.actualizar);

    //consecutivos
    requestsRouter.get('/consecutivos/listar', consecutivosController.listar);
    requestsRouter.post('/consecutivos/actualizar', consecutivosController.actualizar);


    //usuarios
    requestsRouter.get('/usuarios/listar/:value', usuariosController.listar);
    requestsRouter.get('/usuarios/:key/:value', usuariosController.buscar);
    requestsRouter.post('/usuarios/insertar', usuariosController.insertar);
    requestsRouter.post('/usuarios/eliminar', usuariosController.eliminar);
    requestsRouter.post('/usuarios/actualizar', usuariosController.actualizar);
    requestsRouter.post('/usuarios/validarIngreso', usuariosController.validarIngreso);
    requestsRouter.get('/usuarios/listarPorIdentificacion/:value/:key', usuariosController.listarPorIdentificacion);
    requestsRouter.post('/usuarios/consultar', usuariosController.consultar);

    //configuraciones
    requestsRouter.get('/configuraciones/listar/:value', configuracionesController.listar);
    requestsRouter.get('/configuraciones/:key/:value', configuracionesController.buscar);
    requestsRouter.post('/configuraciones/insertar', configuracionesController.insertar);
    requestsRouter.post('/configuraciones/eliminar', configuracionesController.eliminar);
    requestsRouter.post('/configuraciones/actualizar', configuracionesController.actualizar);
    requestsRouter.post('/configuraciones/validarIngreso', configuracionesController.validarIngreso);
    requestsRouter.get('/configuraciones/listarPorIdentificacion/:value/:key', configuracionesController.listarPorIdentificacion);
    requestsRouter.post('/configuraciones/consultar', configuracionesController.consultar);

    //solicitudes_requisiciones
    requestsRouter.get('/solicitudes_requisiciones/listar/:value', solicitudes_requisicionesController.listar);
    requestsRouter.get('/requisiciones/resumen/ultimos-3-meses', solicitudes_requisicionesController.resumenUltimosTresMeses);
    requestsRouter.get('/solicitudes_requisiciones/:key/:value', solicitudes_requisicionesController.buscar);
    requestsRouter.post('/solicitudes_requisiciones/insertar', solicitudes_requisicionesController.insertar);
    requestsRouter.post('/solicitudes_requisiciones/eliminar', solicitudes_requisicionesController.eliminar);
    requestsRouter.post('/solicitudes_requisiciones/actualizar', solicitudes_requisicionesController.actualizar);
    requestsRouter.post('/solicitudes_requisiciones/validarIngreso', solicitudes_requisicionesController.validarIngreso);
    requestsRouter.get('/solicitudes_requisiciones/listarPorIdentificacion/:value/:key', solicitudes_requisicionesController.listarPorIdentificacion);
    requestsRouter.get('/solicitudes_requisiciones/listarporestado/:value/:key', solicitudes_requisicionesController.listarporestado);
    requestsRouter.post('/solicitudes_requisiciones/consultar', solicitudes_requisicionesController.consultar);
    

    //requsiciones
    requestsRouter.post('/requisiciones/informes', solicitudes_requisicionesController.informe);

    //roles
    requestsRouter.get('/roles/listar/:value', rolesController.listar);
    requestsRouter.get('/roles/:key/:value', rolesController.buscar);
    requestsRouter.post('/roles/insertar', rolesController.insertar);
    requestsRouter.post('/roles/eliminar', rolesController.eliminar);
    requestsRouter.post('/roles/actualizar', rolesController.actualizar);
    requestsRouter.post('/roles/consultar', rolesController.consultar);


    //softwares
    requestsRouter.get('/softwares/listar/:value', softwaresController.listar);
    requestsRouter.get('/softwares/:key/:value', softwaresController.buscar);
    requestsRouter.post('/softwares/insertar', softwaresController.insertar);
    requestsRouter.post('/softwares/eliminar', softwaresController.eliminar);
    requestsRouter.post('/softwares/actualizar', softwaresController.actualizar);

    //empresa_sedes
    requestsRouter.get('/empresa_sedes/listar/:value', empresa_sedesController.listar);
    requestsRouter.get('/empresa_sedes/:key/:value', empresa_sedesController.buscar);
    requestsRouter.post('/empresa_sedes/insertar', empresa_sedesController.insertar);
    requestsRouter.post('/empresa_sedes/eliminar', empresa_sedesController.eliminar);
    requestsRouter.post('/empresa_sedes/actualizar', empresa_sedesController.actualizar);

    //cirugiasolicitudes
    requestsRouter.get('/cirugiasolicitudes/listar/:value', solicitudescirugiasController.listar);
    requestsRouter.get('/cirugiasolicitudes/:key/:value', solicitudescirugiasController.buscar);
    requestsRouter.post('/cirugiasolicitudes/insertar', solicitudescirugiasController.insertar);
    requestsRouter.post('/cirugiasolicitudes/eliminar', solicitudescirugiasController.eliminar);
    requestsRouter.post('/cirugiasolicitudes/actualizar', solicitudescirugiasController.actualizar);

    //cirugiaseguimiento
    requestsRouter.get('/cirugiaseguimiento/listar/:value', cirugiaseguimientosController.listar);
    requestsRouter.get('/cirugiaseguimiento/:key/:value', cirugiaseguimientosController.buscar);
    requestsRouter.post('/cirugiaseguimiento/insertar', cirugiaseguimientosController.insertar);
    requestsRouter.post('/cirugiaseguimiento/eliminar', cirugiaseguimientosController.eliminar);
    requestsRouter.post('/cirugiaseguimiento/actualizar', cirugiaseguimientosController.actualizar);

    //seguimientosalmacenamientos
    requestsRouter.get('/seguimientosalmacenamientos/listar/:value', seguimientosalmacenamientosController.listar);
    requestsRouter.get('/seguimientosalmacenamientos/:key/:value', seguimientosalmacenamientosController.buscar);
    requestsRouter.post('/seguimientosalmacenamientos/insertar', seguimientosalmacenamientosController.insertar);
    requestsRouter.post('/seguimientosalmacenamientos/eliminar', seguimientosalmacenamientosController.eliminar);
    requestsRouter.post('/seguimientosalmacenamientos/actualizar', seguimientosalmacenamientosController.actualizar);
    requestsRouter.post('/seguimientosalmacenamientos/evidencia/upload', seguimientosalmacenamientosController.uploadEvidencia);
    requestsRouter.post('/seguimientosalmacenamientos/informeAdherencia', seguimientosalmacenamientosController.informeAdherencia);
    requestsRouter.post('/seguimientosalmacenamientos/listarHistorial', seguimientosalmacenamientosController.listarHistorial);

 
    //serviciosseguimiento
    requestsRouter.get('/serviciosseguimiento/listar/:value', serviciosseguimientoController.listar);
    requestsRouter.get('/serviciosseguimiento/:key/:value', serviciosseguimientoController.buscar);
    requestsRouter.post('/serviciosseguimiento/insertar', serviciosseguimientoController.insertar);
    requestsRouter.post('/serviciosseguimiento/eliminar', serviciosseguimientoController.eliminar);
    requestsRouter.post('/serviciosseguimiento/actualizar', serviciosseguimientoController.actualizar);

    //empresa_unidades
    requestsRouter.get('/empresa_unidades/listar/:value', empresa_unidadesController.listar);
    requestsRouter.get('/empresa_unidades/:key/:value', empresa_unidadesController.buscar);
    requestsRouter.post('/empresa_unidades/insertar', empresa_unidadesController.insertar);
    requestsRouter.post('/empresa_unidades/eliminar', empresa_unidadesController.eliminar);
    requestsRouter.post('/empresa_unidades/actualizar', empresa_unidadesController.actualizar);

    //conciliacion medicamentos
    requestsRouter.get('/conciliacion_medicamentos/listar/:value', conciliacionMedicamentosController.listar);
    requestsRouter.get('/conciliacion_medicamentos/:key/:value', conciliacionMedicamentosController.buscar);
    requestsRouter.post('/conciliacion_medicamentos/insertar', conciliacionMedicamentosController.insertar);
    requestsRouter.post('/conciliacion_medicamentos/eliminar', conciliacionMedicamentosController.eliminar);
    requestsRouter.post('/conciliacion_medicamentos/actualizar', conciliacionMedicamentosController.actualizar); 

    //prescripciones
    requestsRouter.post('/prescripciones/listarPorPacientes/', prescripcionesController.listarPorPacientes);
    requestsRouter.get('/prescripciones/eliminarPorAdmision/:value', prescripcionesController.eliminarPorAdmision);
    requestsRouter.get('/prescripciones/archivadas/ultimos-6-meses', prescripcionesController.archivadasUltimosSeisMeses);
    requestsRouter.get('/prescripciones/archivadas/ultimos-3-meses', prescripcionesController.archivadasUltimosSeisMeses);
    requestsRouter.get('/prescripciones/resumen/mes-actual', prescripcionesController.resumenMesActual);
    requestsRouter.get('/prescripciones/:key/:value', prescripcionesController.buscar);
    requestsRouter.post('/prescripciones/insertar', prescripcionesController.insertar);
    requestsRouter.post('/prescripciones/eliminar', prescripcionesController.eliminar);
    requestsRouter.post('/prescripciones/eliminarPorId', prescripcionesController.eliminarPorId);
    requestsRouter.post('/prescripciones/actualizar', prescripcionesController.actualizar);
    requestsRouter.post('/prescripciones/agruparPacientes', prescripcionesController.agruparPacientes);
    requestsRouter.get('/prescripciones/consultarFiltros', prescripcionesController.consultarFiltros);
    requestsRouter.post('/prescripciones/informe', prescripcionesController.informe);
    requestsRouter.post('/prescripciones/ActualizarUnidad', prescripcionesController.ActualizarUnidad);
    requestsRouter.post('/prescripciones/informeGlobal', prescripcionesController.informeGlobal);
    requestsRouter.post('/prescripciones/medicamentoPendientes', prescripcionesController.medicamentoPendientes);
    requestsRouter.post('/prescripciones/informeAuditoria', prescripcionesController.informeAuditoria);    

    //prescripcionesLogs
    requestsRouter.post('/prescripcioneslogs/listarPorPacientes/', prescripcionesLogsController.listarPorPacientes);
    requestsRouter.get('/prescripcioneslogs/eliminarPorAdmision/:value', prescripcionesLogsController.eliminarPorAdmision);
    requestsRouter.get('/prescripcioneslogs/:key/:value', prescripcionesLogsController.buscar);
    requestsRouter.post('/prescripcioneslogs/insertar', prescripcionesLogsController.insertar);
    requestsRouter.post('/prescripcioneslogs/eliminar', prescripcionesLogsController.eliminar);
    requestsRouter.post('/prescripcioneslogs/actualizar', prescripcionesLogsController.actualizar);
    requestsRouter.post('/prescripcioneslogs/agruparPacientes', prescripcionesLogsController.agruparPacientes);
    requestsRouter.get('/prescripcioneslogs/consultarFiltros', prescripcionesLogsController.consultarFiltros);
    requestsRouter.post('/prescripcioneslogs/informe', prescripcionesLogsController.informe);
    requestsRouter.post('/prescripcioneslogs/consultar', prescripcionesLogsController.consultar);


    //devoluciones
    requestsRouter.post('/devoluciones/listarPorPacientes/', devolucionesController.listarPorPacientes);
    requestsRouter.get('/devoluciones/consultarporAdmision/:value', devolucionesController.consultarporAdmision);
    requestsRouter.get('/devoluciones/resumen/ultimos-3-meses', devolucionesController.resumenUltimosTresMeses);
    requestsRouter.get('/devoluciones/:key/:value', devolucionesController.buscar);
    requestsRouter.post('/devoluciones/insertar', devolucionesController.insertar);
    requestsRouter.post('/devoluciones/eliminar', devolucionesController.eliminar);
    requestsRouter.post('/devoluciones/actualizar', devolucionesController.actualizar);
    requestsRouter.post('/devoluciones/agruparPacientes', devolucionesController.agruparPacientes);
    requestsRouter.get('/devoluciones/consultarFiltros', devolucionesController.consultarFiltros);
    requestsRouter.post('/devoluciones/informe', devolucionesController.informe);
    


    //devoluciones Aprovechamiento Confirmadas
    requestsRouter.get('/devolucionesAprovechamientoConfirmadas/:key/:value', devoluciones_aprovechamiento_confirmadasController.buscar);
    requestsRouter.post('/devolucionesAprovechamientoConfirmadas/insertar', devoluciones_aprovechamiento_confirmadasController.insertar);
    requestsRouter.post('/devolucionesAprovechamientoConfirmadas/eliminar', devoluciones_aprovechamiento_confirmadasController.eliminar);
    requestsRouter.post('/devolucionesAprovechamientoConfirmadas/actualizar', devoluciones_aprovechamiento_confirmadasController.actualizar);
    requestsRouter.post('/devolucionesAprovechamientoConfirmadas/listarHistorial', devoluciones_aprovechamiento_confirmadasController.listarHistorial);
    requestsRouter.post('/devolucionesAprovechamientoConfirmadas/informeAprovechamiento', devoluciones_aprovechamiento_confirmadasController.informeAprovechamiento);

    //dispensaciones
    requestsRouter.get('/dispensaciones/listar/:value/:key', dispensacionesController.listar);
    requestsRouter.get('/dispensaciones/listarPacientes/:value/:key', dispensacionesController.listarPacientes);
    requestsRouter.get('/dispensaciones/listarProductos/:value/:key', dispensacionesController.listarProductos);
    requestsRouter.get('/dispensaciones/:key/:value', dispensacionesController.buscar);
    requestsRouter.post('/dispensaciones/insertar', dispensacionesController.insertar);
    requestsRouter.post('/dispensaciones/informe', dispensacionesController.informe);
    requestsRouter.post('/dispensaciones/informeTiempoCiclo', dispensacionesController.informeTiempoCiclo);
    requestsRouter.post('/dispensaciones/informeAprovechamiento', dispensacionesController.informeAprovechamiento);
    requestsRouter.post('/dispensaciones/informeAuditoriaMedicamentos', dispensacionesController.AudiroriaMedicamentos);
    requestsRouter.post('/dispensaciones/eliminar', dispensacionesController.eliminar);
    requestsRouter.post('/dispensaciones/actualizar', dispensacionesController.actualizar);
    requestsRouter.post('/dispensaciones/listarHistorial', dispensacionesController.listarHistorial);
    requestsRouter.get('/dispensaciones/buscarBorrador/:key/:value', dispensacionesController.buscarBorrador);
    requestsRouter.get('/dispensaciones/consultarFiltros', dispensacionesController.consultarFiltros);
    requestsRouter.post('/dispensaciones/consultarHistorial', dispensacionesController.consultarHistorial);
    requestsRouter.post('/dispensaciones/informeDescuentos', dispensacionesController.informeDescuentos);
    requestsRouter.post('/dispensaciones/informePeriodo', dispensacionesController.informePeriodo);
    requestsRouter.post('/dispensaciones/informeMasivo', dispensacionesController.informeMasivo);
    requestsRouter.post('/dispensaciones/informeMasivo/csv', dispensacionesController.informeMasivoCsv);


    //recepciones
    requestsRouter.get('/recepciones/listar/:value', recepcionesController.listar);
    requestsRouter.get('/recepciones/:key/:value', recepcionesController.buscar);
    requestsRouter.post('/recepciones/insertar', recepcionesController.insertar);
    requestsRouter.post('/recepciones/eliminar', recepcionesController.eliminar);
    requestsRouter.post('/recepciones/actualizar', recepcionesController.actualizar);

    //motivo devolucione 
    requestsRouter.get('/motivoDevolicon/listar/', motivo_devolucionesController.listar);
    requestsRouter.post('/motivoDevolicon/insertar', motivo_devolucionesController.insertar);
    requestsRouter.post('/motivoDevolicon/actualizar', motivo_devolucionesController.actualizar);

    //dispensaciones requisiciones
    requestsRouter.get('/dispensaciones_requisiciones/listar/:value', dispensaciones_requisicionesController.listar);
    requestsRouter.get('/dispensaciones_requisiciones/:key/:value', dispensaciones_requisicionesController.buscar);
    requestsRouter.post('/dispensaciones_requisiciones/insertar', dispensaciones_requisicionesController.insertar);
    requestsRouter.post('/dispensaciones_requisiciones/eliminar', dispensaciones_requisicionesController.eliminar);
    requestsRouter.post('/dispensaciones_requisiciones/actualizar', dispensaciones_requisicionesController.actualizar);
    requestsRouter.get('/prescripciones/listarPorPacientes/:value', prescripcionesController.listarPorPacientes);
    requestsRouter.get('/dispensaciones_requisiciones/listarporestado/:value/:key/:Empresa', dispensaciones_requisicionesController.listarporestado);
    requestsRouter.get('/dispensaciones_requisiciones/listarHistorial', dispensaciones_requisicionesController.listarHistorial)

    //recepcionesrequisicionesrecibidas
    requestsRouter.get('/recepcionesrequisicionesrecibidas/listar/:value', recepcionesrequisicionesrecibidas_Controller.listar);
    requestsRouter.get('/recepcionesrequisicionesrecibidas/:key/:value', recepcionesrequisicionesrecibidas_Controller.buscar);
    requestsRouter.post('/recepcionesrequisicionesrecibidas/insertar', recepcionesrequisicionesrecibidas_Controller.insertar);
    requestsRouter.post('/recepcionesrequisicionesrecibidas/eliminar', recepcionesrequisicionesrecibidas_Controller.eliminar);
    requestsRouter.post('/recepcionesrequisicionesrecibidas/actualizar', recepcionesrequisicionesrecibidas_Controller.actualizar);
    requestsRouter.get('/prescripciones/listarPorPacientes/:value', prescripcionesController.listarPorPacientes);
    requestsRouter.get('/recepcionesrequisicionesrecibidas/listarporestado/:value/:key/:Empresa', recepcionesrequisicionesrecibidas_Controller.listarporestado);
    requestsRouter.get('/recepcionesrequisicionesrecibidas/listarHistorial', recepcionesrequisicionesrecibidas_Controller.listarHistorial)

    //interfaces
    requestsRouter.get('/interfaces/', interfacesController.buscar);


    //request
    router.use('/', indexRouter);
    router.use('/', requestsRouter);

    //Medicamentos
    requestsRouter.post('/medicamentos/listar', medicamentosController.listar);
    requestsRouter.get('/medicamentos/:key/:value', medicamentosController.buscar);
    requestsRouter.post('/medicamentos/insertar', medicamentosController.insertar);
    requestsRouter.post('/medicamentos/eliminar', medicamentosController.eliminar);
    requestsRouter.post('/medicamentos/actualizar', medicamentosController.actualizar);
    requestsRouter.post('/medicamentos/agruparPacientes', medicamentosController.agruparPacientes);
    requestsRouter.post('/medicamentos/consultar/', medicamentosController.consultar);
    requestsRouter.get('/medicamentos/listarPorCodMed/:key/:value', medicamentosController.listarPorCodMed);
    requestsRouter.post('/medicamentos/informe', medicamentosController.informe);


    //Softwares
    requestsRouter.get('/softwares/listar/:value', softwaresController.listar);

    //farmacia devoluciones
    requestsRouter.get('/farmacia_devoluciones/listar/:value', farmacia_devolucionesController.listar);
    requestsRouter.get('/farmacia_devoluciones/:key/:value', farmacia_devolucionesController.buscar);
    requestsRouter.post('/farmacia_devoluciones/insertar', farmacia_devolucionesController.insertar);
    requestsRouter.post('/farmacia_devoluciones/eliminar', farmacia_devolucionesController.eliminar);
    requestsRouter.post('/farmacia_devoluciones/actualizar', farmacia_devolucionesController.actualizar);
    requestsRouter.post('/farmacia_devoluciones/listarHistorial', farmacia_devolucionesController.listarHistorial);
    requestsRouter.get('/farmacia_devoluciones/buscarBorrador/:key/:value', farmacia_devolucionesController.buscarBorrador);
    requestsRouter.get('/farmacia_devoluciones/consultarFiltros', farmacia_devolucionesController.consultarFiltros);
    requestsRouter.post('/farmacia_devoluciones/informe', farmacia_devolucionesController.informe);

    // solicitudes devoluciones 
    requestsRouter.get('/solicitudes_devoluciones/listar/:value', solicitudes_devolucionesController.listar);
    requestsRouter.get('/solicitudes_devoluciones/:key/:value', solicitudes_devolucionesController.buscar);
    requestsRouter.post('/solicitudes_devoluciones/insertar', solicitudes_devolucionesController.insertar);
    requestsRouter.post('/solicitudes_devoluciones/eliminar', solicitudes_devolucionesController.eliminar);
    requestsRouter.post('/solicitudes_devoluciones/actualizar', solicitudes_devolucionesController.actualizar);
    requestsRouter.post('/solicitudes_devoluciones/listarHistorial', solicitudes_devolucionesController.listarHistorial);


    //divisionPolitica
    requestsRouter.get('/municipios/:key/:value', divisionPoliticaController.findMunicipios);
    requestsRouter.get('/paises/:key/:value', divisionPoliticaController.findPaises);
    requestsRouter.get('/paises/', divisionPoliticaController.searchPaises);
    requestsRouter.get('/corregimientos/:key/:value', divisionPoliticaController.findCorregimientos);
    requestsRouter.get('/corregimientos/', divisionPoliticaController.searchCorregimientos);
    requestsRouter.get('/localidades/:key/:value', divisionPoliticaController.findLocalidades);
    requestsRouter.get('/localidades/', divisionPoliticaController.searchLocalidades);
    requestsRouter.get('/barrios/:key/:value', divisionPoliticaController.findBarrios);
    requestsRouter.get('/barrios/', divisionPoliticaController.searchBarrios);


    //homologacion bodegasporsedes
    requestsRouter.post('/homologacionBodegasPorSedes/listar', homologacionBodegasPorSedesController.listar); 
    requestsRouter.post('/homologacionBodegasPorSedes/listarMasivo', homologacionBodegasPorSedesController.listarMasivo); 



    return router;
};