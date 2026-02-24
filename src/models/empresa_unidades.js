const mongoose = require('mongoose');
const schema = mongoose.Schema;

const empresa_unidadesSchema = schema({
	Codigo: String,
	Nombre: String,
	Descripcion: String,
	Empresa: { type: schema.Types.ObjectId, ref: 'empresas' }
});

const empresa_unidades = mongoose.model('empresa_unidades', empresa_unidadesSchema);
module.exports = empresa_unidades;