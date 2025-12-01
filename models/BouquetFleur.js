export default (sequelize, DataTypes) => {
  const BouquetFleur = sequelize.define("BouquetFleur", {
    quantite: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  });

  return BouquetFleur;
};
