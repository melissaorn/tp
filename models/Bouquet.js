module.exports = (sequelize, DataTypes) => {
  const Bouquet = sequelize.define("Bouquet", {
    nom: DataTypes.STRING,
    descr: DataTypes.STRING,
    image: DataTypes.STRING,
    nbFleurs: DataTypes.INTEGER,
    likes: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    userId: {
      // 🔥 AJOUT IMPORTANT
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  });

  return Bouquet;
};
