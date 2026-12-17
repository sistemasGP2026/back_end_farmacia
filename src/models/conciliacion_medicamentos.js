const mongoose = require('mongoose');
const schema = mongoose.Schema;

const conciliacionMedicamentosSchema = schema({
  Paciente: {
    nombre: String,
    historiaClinica: { type: String, index: true },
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
  Estado: { type: String, default: 'APROBADO', index: true },
  CodigoSede: { type: String, index: true },
  UsuarioRegistroId: String,
  UsuarioRegistro: String,
  CreatedAt: { type: Date, default: Date.now, index: true },
  UpdatedAt: { type: Date, default: Date.now },
});

const model = mongoose.model('conciliacion_medicamentos', conciliacionMedicamentosSchema);
module.exports = model;
