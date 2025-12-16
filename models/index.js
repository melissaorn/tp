const { Sequelize, DataTypes } = require("sequelize");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./database.sqlite",
  logging: false
});

// import models (functions)
const User = require("./User")(sequelize, DataTypes);
const Bouquet = require("./Bouquet")(sequelize, DataTypes);
const Fleur = require("./Fleur")(sequelize, DataTypes);

// relations
User.belongsToMany(Bouquet, { through: "UserLikes", as: "likedBouquets" });
Bouquet.belongsToMany(User, { through: "UserLikes", as: "likers" });

Bouquet.hasMany(Fleur, { as: "fleurs", foreignKey: "bouquetId", onDelete: "CASCADE" });
Fleur.belongsTo(Bouquet, { as: "bouquet", foreignKey: "bouquetId" });

User.hasMany(Bouquet, { foreignKey: "userId" });
Bouquet.belongsTo(User, { foreignKey: "userId" });


module.exports = { sequelize, User, Bouquet, Fleur };
