const mongoose = require('mongoose');
const schema = mongoose.Schema;

const usuarioSchema = schema({
	Sede: String,
	IdUsuario: String,
	TipoIdentificacion: String,
	Identificacion: String,
	PrimerNombre: String,
	SegundoNombre: String,
	PrimerApellido: String,
	SegundoApellido: String,
	NombreCompleto: String,
	IdEmpresa: String,
	Empresa: { type: schema.Types.ObjectId, ref: 'empresas' },
	Login: String,
	Clave: String,
	FechaNacimiento: Date,
	IdPais: String,
	Pais: String,
	NombrePais: String,
	Pais: Object,
	Municipio: String,
	NombreMunicipio: String,
	Email: String,
	Direccion: String,
	Celular: String,
	Telefono: String,
	Foto: String,
	Activo: Boolean,
	IdUsuarioRegistro: String,
	FechaRegistro: Date,
	IdUsuarioActualizacion: String,
	FechaActualizacion: Date,
	IdRol: String,
	Rol: { type: schema.Types.ObjectId, ref: 'roles' },
	Regionales: [{
		IdRegional: { type: schema.Types.ObjectId, ref: 'empresa_sedes' },
		Codigo: String,
		Nombre: String,
	}],
	Bodegas: [{ 
		IdBodega: String,
		Codigo: String,
		Nombre: String,
	}],
	

	// Rol: String,

});

const usuario = mongoose.model('usuarios', usuarioSchema);
module.exports = usuario;