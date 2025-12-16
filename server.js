const express = require("express");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===============================
// CORS (JWT = pas de credentials)
// ===============================
app.use(
  cors({
    origin: "http://localhost:3000",
  })
);

// ===============================
// Middleware JWT (global)
// ===============================
const jwt = require("jsonwebtoken");
const JWT_SECRET = "jwt-secret-key";

// Ce middleware lit le token et remplit req.user
app.use((req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    req.user = null;
    return next();
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
  } catch (err) {
    req.user = null;
  }

  next();
});

// ===============================
// Fichiers statiques
// ===============================
app.use("/img", express.static("img"));

// ===============================
// Sequelize
// ===============================
const db = require("./models");
const { sequelize } = db;

// ===============================
// Routes
// ===============================
const bouquetRoutes = require("./routes/bouquet.routes");
const fleurRoutes = require("./routes/fleur.routes");
const userRoutes = require("./routes/user.routes");
const authRoutes = require("./routes/auth.routes");
const backofficeRoutes = require("./routes/backoffice.routes");

app.use("/bouquets", bouquetRoutes);
app.use("/fleurs", fleurRoutes);
app.use("/users", userRoutes);
app.use("/auth", authRoutes);
app.use("/backoffice", backofficeRoutes);

// ===============================
// Lancement serveur
// ===============================
const PORT = 3001;

sequelize
  .sync({ force: false })
  .then(() => {
    console.log("📦 Base synchronisée.");
    app.listen(PORT, () => {
      console.log(`🚀 Backend JWT lancé sur http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Erreur lors de la synchronisation :", err);
  });
