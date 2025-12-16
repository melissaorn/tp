const { User } = require("../models");

// ===============================
// TOUS LES UTILISATEURS
// ===============================
exports.findAll = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["id", "username", "email", "fullName"], // ❌ pas de password
    });

    // Si non authentifié, on peut limiter encore plus (optionnel)
    if (!req.user) {
      const filtered = users.map((u) => ({
        id: u.id,
        username: u.username,
        fullName: u.fullName,
      }));
      return res.json(filtered);
    }

    res.json(users);
  } catch (err) {
    console.error("Error in findAll users:", err);
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// UTILISATEUR PAR ID
// ===============================
exports.findById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ["id", "username", "email", "fullName"], // ❌ pas de password
    });

    if (!user) {
      return res.status(404).json({ error: "Utilisateur non trouvé" });
    }

    // Si non authentifié → infos minimales
    if (!req.user) {
      return res.json({
        id: user.id,
        username: user.username,
        fullName: user.fullName,
      });
    }

    res.json(user);
  } catch (err) {
    console.error("Error in findById user:", err);
    res.status(500).json({ error: err.message });
  }
};
