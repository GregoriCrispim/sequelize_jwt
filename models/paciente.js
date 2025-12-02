'use strict';

module.exports = (sequelize, DataTypes) => {
  const Paciente = sequelize.define('Paciente', {
    nome: {
      type: DataTypes.STRING,
      allowNull: false
    },
    idade: DataTypes.INTEGER,
    sexo: DataTypes.STRING,
    usuario: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    senha: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    tableName: 'Pacientes'
  });

  return Paciente;
};
