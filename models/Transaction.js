export default (sequelize, DataTypes) => {
  const Transaction = sequelize.define("Transaction", {
    date: {
      type: DataTypes.DATE,
      allowNull: false
    }
  });

  return Transaction;
};
