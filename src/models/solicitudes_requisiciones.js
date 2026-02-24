const mongoose = require('mongoose');
const schema = mongoose.Schema;

const solicitudes_requisicionesSchema = schema({
	Sede: String,
	UsuarioFarmacia: String,
    IdentificacionUsuario: String,
	Fecha: Date,
	txtFecha: String,
	Hora: Date,
	FechaHora: String,
	txtHora: String,
	CodigoUnidad: String,
	Unidades: String,
	SedeDestino: String,
	Observaciones: String,
	Usuario: String,
	Estado: String,
	TotalMedicamentos: Number,
	Empresa: { type: schema.Types.ObjectId, ref: 'empresas' },
    ArrayMedicamentos:  [
		{
		  Atc: String,
		  Codigo: String,
		  CodPos: String,
		  Descripcion: String,
		  Grupo: String,
		  Id: String,
		  Forma: String,
		  Concentracion: String,
		  Cantidad: Number,
		  Entregado: Number,
		  Pendiente: Number
		},
	  ]
});

const solicitudes_requisiciones = mongoose.model('farmacia_requisicionessolicitudes', solicitudes_requisicionesSchema);
module.exports = solicitudes_requisiciones;