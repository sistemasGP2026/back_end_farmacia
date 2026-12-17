const rolesRepository = require('../../repositories/dispensaciones');

const columnas = [
  '_id',
  'FechaRegistro',
  'Paciente',
  'IdentificacionPaciente',
  'Edad',
  'UnidadFuncional',
  'Erp',
  'CentroAtencion',
  'Caso',
  'Plan',
  'UsuarioFarmacia',
  'TipoDocumento',
  'Medicamento',
  'CantidadMedicamento',
  'Producto',
  'CodigoEntrega',
  'Codigo',
  'CantidadProducto',
  'Aprovechamiento',
  'NombreUnidadFuncional',
  'CodigoUnidadFuncional',
  'CodigoBodegaUsuario',
  'NombreBodegaUsuario'
];

const valorCsv = valor => {
  let texto = '';
  if (valor !== null && valor !== undefined) {
    texto = valor instanceof Date ? valor.toISOString() : String(valor);
  }
  return '"' + texto.replace(/"/g, '""') + '"';
};

const esperarDrenaje = res => new Promise((resolve, reject) => {
  const limpiar = () => {
    res.removeListener('drain', alDrenar);
    res.removeListener('close', alCerrar);
    res.removeListener('error', alError);
  };
  const alDrenar = () => {
    limpiar();
    resolve();
  };
  const alCerrar = () => {
    limpiar();
    reject(new Error('El cliente cerró la descarga antes de completarla.'));
  };
  const alError = error => {
    limpiar();
    reject(error);
  };

  res.once('drain', alDrenar);
  res.once('close', alCerrar);
  res.once('error', alError);
});

async function handler(req, res) {
  const filtros = req.body || {};
  if (!filtros.FechaInicio || !filtros.FechaFin) {
    return res.status(400).json({
      Error: true,
      Message: 'FechaInicio y FechaFin son requeridas'
    });
  }

  try {
    const nombreArchivo = 'Informe_Dispensaciones_' + new Date().toISOString().slice(0, 10) + '.csv';
    res.status(200);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="' + nombreArchivo + '"');
    res.setHeader('Cache-Control', 'no-store');
    res.flushHeaders();
    res.write('\uFEFF' + columnas.map(valorCsv).join(',') + '\r\n');

    const resultado = await rolesRepository.informeMasivo(filtros, async registro => {
      const linea = columnas.map(columna => valorCsv(registro[columna])).join(',') + '\r\n';
      if (!res.write(linea)) {
        await esperarDrenaje(res);
      }
    });

    if (resultado.status !== 'SUCCEEDED') {
      throw new Error(resultado.failure_message || 'No se pudo consultar el informe masivo.');
    }

    res.end();
  } catch (error) {
    console.error('Error en exportación CSV de informeMasivo:', error);
    if (res.headersSent) {
      res.destroy(error);
      return;
    }
    res.status(500).json({ Error: true, Message: 'No se pudo generar el CSV' });
  }
}

module.exports = handler;