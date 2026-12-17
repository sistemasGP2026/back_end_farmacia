const mongoose = require('mongoose');

const schema = mongoose.Schema;

const conciliacionMedicamentosHistoricosSchema = schema({
  OriginalId: String,
  Paciente: {
    nombre: String,
    historiaClinica: String,
    fechaIngreso: String,
    edad: String,
    sexo: String,
    servicio: String,
    cama: String,
    sexoDetalle: String,
    profesionalCargo: String,
    nombreQuienEmite: String,
  },
  Medicamentos: [
    {
      medicamento: String,
      lote: String,
      fv: String,
      cantidad: String,
      numero: String,
      vigente: String,
      fvMayor3Meses: String,
      sinTurbidez: String,
      sinParticulasExtrañas: String,
      sinSedimento: String,
      rotulaCompleta: String,
      rotulacionLegible: String,
      conservarFrio: String,
      colorCaracteristico: String,
      aspectoCaracteristico: String,
      resultado: String,
    },
  ],
  Seguimiento: {
    cambioMedicacion: { type: Boolean, default: false },
    interrupcionTratamiento: { type: Boolean, default: false },
    cambioDosis: { type: Boolean, default: false },
    duracionInsuficiente: { type: Boolean, default: false },
    tratamientoNoRequerido: { type: Boolean, default: false },
    omissionMedicamentos: { type: Boolean, default: false },
    dosis: { type: Boolean, default: false },
    via: { type: Boolean, default: false },
    frecuencia: { type: Boolean, default: false },
    otros: { type: Boolean, default: false },
  },
  Observaciones: String,
  Estado: { type: String, default: 'APROBADO' },
  CodigoSede: String,
  UsuarioRegistroId: String,
  UsuarioRegistro: String,
  UsuarioEliminacionId: String,
  UsuarioEliminacion: String,
  MotivoEliminacion: String,
  FechaEliminacion: { type: Date, default: Date.now },
  CreatedAt: { type: Date, default: Date.now },
  UpdatedAt: { type: Date, default: Date.now },
}, { collection: 'conciliacion_medicamentos_historicos' });

const model = mongoose.model('conciliacion_medicamentos_historicos', conciliacionMedicamentosHistoricosSchema);
module.exports = model;
