const Prescripciones = require('../../models/prescripciones');
const PrescripcionesLogs = require('../../models/prescripcioneslogs');

module.exports = async (req, res) => {
  try {
    const { FechaInicio, FechaFin, Sede } = req.body || {};

    const baseFilter = { InconsistenciaDispensacion: true };

    // Fecha filter on FechaRegistro
    const dateFilter = {};
    if (FechaInicio) {
      const d1 = new Date(FechaInicio);
      if (!isNaN(d1)) dateFilter.$gte = d1;
    }
    if (FechaFin) {
      const d2 = new Date(FechaFin);
      if (!isNaN(d2)) dateFilter.$lte = d2;
    }

    const filtros = Object.assign({}, baseFilter);
    if (Object.keys(dateFilter).length) {
      filtros.FechaRegistro = dateFilter;
    }

    if (Sede) {
      // assume Sede is a code; match CodigoCentroAtencion or NombreCentroAtencion
      filtros.$or = [
        { CodigoCentroAtencion: Sede },
        { NombreCentroAtencion: new RegExp(Sede, 'i') }
      ];
    }

    const [presc, prescLogs] = await Promise.all([
      Prescripciones.find(filtros).lean().exec(),
      PrescripcionesLogs.find(filtros).lean().exec()
    ]);

    const datos = [];
    if (presc && presc.length) presc.forEach(p => datos.push(Object.assign({}, p, { _source: 'prescripciones' })));
    if (prescLogs && prescLogs.length) prescLogs.forEach(p => datos.push(Object.assign({}, p, { _source: 'prescripciones_logs' })));

    return res.status(200).json({ datos });
  } catch (error) {
    console.error('medicamentoPendientes error', error);
    return res.status(500).json({ failure: true, message: error.message || String(error) });
  }
};
