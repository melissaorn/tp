const { User } = require("../models");
const jwt = require("jsonwebtoken");

// ⚠️ Clé secrète JWT (pour le TP, en dur)
const JWT_SECRET = "jwt-secret-key";

// ===============================
// REGISTER (pas d'auth ici)
// ===============================
exports.register = async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;

    if (!username || !email || !password || !fullName) {
      return res.status(400).json({ error: "Champs manquants" });
    }

    const user = await User.create({
      username,
      email,
      password,
      fullName,
    });

    res.json({ message: "Utilisateur créé", user });
  } catch (err) {
    console.error("Error in register:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// ===============================
// LOGIN (JWT)
// ===============================
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 👇 Ajoutez ces logs
    console.log("=== LOGIN DEBUG ===");
    console.log("Body reçu:", req.body);
    console.log("Username:", username);
    console.log("Password:", password);

    if (!username || !password) {
      console.log("❌ Champs manquants");
      return res.status(400).json({ error: "Username et password requis" });
    }

    console.log("🔍 Recherche utilisateur:", username);

    const user = await User.findOne({ where: { username, password } });

    console.log("👤 Utilisateur trouvé:", user ? "OUI" : "NON");

    if (user) {
      console.log("✅ User details:", {
        id: user.id,
        username: user.username,
        passwordInDB: user.password,
      });
    }

    if (!user) {
      console.log("❌ Identifiants invalides");
      return res.status(401).json({ error: "Identifiants invalides" });
    }

    const payload = {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });

    console.log("✅ Connexion réussie!");
    res.json({
      message: "Authentification réussie",
      token,
      user: payload,
    });
  } catch (err) {
    console.error("💥 Error in login:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};
// ===============================
// LOGOUT (JWT)
// ===============================
// En JWT, le serveur ne garde rien.
// Le front supprime juste le token.
exports.logout = (req, res) => {
  res.json({ message: "Déconnecté" });
};

// ===============================
// ME (QUI SUIS-JE ?)
// ===============================
exports.me = (req, res) => {
  // req.user sera rempli par le middleware JWT
  if (!req.user) {
    return res.json({ user: null });
  }

  res.json({ user: req.user });
};

// ===============================
// isAuthenticated (JWT)
// ===============================
// Middleware logique (utilisé côté front via Redux)
exports.isAuthenticated = (req, res, next) => {
  if (req.user) {
    return true;
  }
  return false;
};

// ===============================
// whoIsAuthenticated (JWT)
// ===============================
exports.whoIsAuthenticated = (req, res) => {
  if (req.user) {
    return res.json({
      authenticated: true,
      user: req.user,
    });
  }

  res.json({ authenticated: false });
};
