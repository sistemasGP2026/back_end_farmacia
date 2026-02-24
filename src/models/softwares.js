const mongoose = require('mongoose');
const schema = mongoose.Schema;

const softwaresSchema = schema({
	Nombre: String,
	Codigo: String,
	Empresa: { type: schema.Types.ObjectId, ref: 'empresas' }
});

const softwares = mongoose.model('softwares', softwaresSchema);
module.exports = softwares;