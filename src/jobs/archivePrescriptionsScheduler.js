const config = require('../../config');
const prescripcionesRepository = require('../repositories/prescripciones');

let isRunning = false;
let schedulerHandle = null;

async function executeArchiveCycle() {
  const schedulerConfig = (config.scheduler && config.scheduler.archivePrescriptions) || {};
  const hoursThreshold = Number(schedulerConfig.hoursThreshold) || 48;
  const batchSize = Number(schedulerConfig.batchSize) || 500;
  const maxBatchesPerRun = Number(schedulerConfig.maxBatchesPerRun) || 10;

  if (isRunning) {
    console.log('[scheduler] Archivo de prescripciones omitido: ya hay una ejecucion en curso');
    return;
  }

  isRunning = true;

  let totalProcessed = 0;
  let totalArchived = 0;
  let totalDeleted = 0;
  let batches = 0;

  try {
    while (batches < maxBatchesPerRun) {
      const response = await prescripcionesRepository.archivarPrescripcionesVencidas({
        hours: hoursThreshold,
        batchSize,
      });

      if (response.status !== 'SUCCEEDED') {
        throw new Error(response.failure_message || 'No fue posible archivar prescripciones vencidas');
      }

      const datos = response.datos || {};
      const processedCount = Number(datos.processedCount) || 0;

      totalProcessed += processedCount;
      totalArchived += Number(datos.archivedCount) || 0;
      totalDeleted += Number(datos.deletedCount) || 0;

      if (!processedCount) {
        break;
      }

      batches += 1;

      if (processedCount < batchSize) {
        break;
      }
    }

    console.log(`[scheduler] Archivo de prescripciones finalizado. lotes=${batches} procesadas=${totalProcessed} archivadas=${totalArchived} eliminadas=${totalDeleted}`);
  } catch (error) {
    console.error(`[scheduler] Error archivando prescripciones: ${error.message}`);
  } finally {
    isRunning = false;
  }
}

function startArchivePrescriptionsScheduler() {
  const schedulerConfig = (config.scheduler && config.scheduler.archivePrescriptions) || {};

  if (!schedulerConfig.enabled) {
    console.log('[scheduler] Archivo automatico de prescripciones deshabilitado por configuracion');
    return null;
  }

  if (schedulerHandle) {
    return schedulerHandle;
  }

  const intervalMinutes = Number(schedulerConfig.intervalMinutes) || 30;
  const intervalMs = intervalMinutes * 60 * 1000;

  console.log(`[scheduler] Archivo automatico de prescripciones habilitado cada ${intervalMinutes} minutos`);

  if (schedulerConfig.runOnStart !== false) {
    executeArchiveCycle();
  }

  schedulerHandle = setInterval(() => {
    executeArchiveCycle();
  }, intervalMs);

  return schedulerHandle;
}

module.exports = {
  startArchivePrescriptionsScheduler,
  executeArchiveCycle,
};