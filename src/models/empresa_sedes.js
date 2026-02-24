const mongoose = require('mongoose');
const schema = mongoose.Schema;

const empresa_sedesSchema = schema({
	Codigo: String,
	Nombre: String,
	Descripcion: String,
	Empresa: { type: schema.Types.ObjectId, ref: 'empresas' },
	Bodega: String
});

const empresa_sedes = mongoose.model('empresa_sedes', empresa_sedesSchema);
module.exports = empresa_sedes;