const mongoose = require('mongoose');
const schema = mongoose.Schema;

const configuracionesSchema = schema({
	Software: {type: String, unique: true},
	NombreSoftware: String,
	CodigoSoftware: String,
	IdSoftware: String,
	Descripcion: String,
	Servidor: String,
	Instancia: String,
	Puerto: String,
	BaseDatos: String,
	Usuario: String,
	Clave: String,
	Empresa: { type: schema.Types.ObjectId, ref: 'empresas' },
	Rol: { type: schema.Types.ObjectId, ref: 'roles' }

});

const configuraciones = mongoose.model('configuraciones', configuracionesSchema);
module.exports = configuraciones;