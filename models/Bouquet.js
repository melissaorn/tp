module.exports = (sequelize, DataTypes) => {
  const Bouquet = sequelize.define("Bouquet", {
    nom: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    descr: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    nbFleurs: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    likes: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    }
  });

  return Bouquet;
};
