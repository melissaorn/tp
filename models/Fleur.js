module.exports = (sequelize, DataTypes) => {
  const Fleur = sequelize.define("Fleur", {
    nom: { type: DataTypes.STRING },
    couleur: { type: DataTypes.STRING },
    prix: { type: DataTypes.FLOAT }
  });

  return Fleur;
};
