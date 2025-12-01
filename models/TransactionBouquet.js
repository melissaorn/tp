export default (sequelize, DataTypes) => {
  const TransactionBouquet = sequelize.define("TransactionBouquet", {
    quantite: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  });

  return TransactionBouquet;
};
