const { User } = require("../models");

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

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username, password } });

    if (!user) {
      return res.status(401).json({ error: "Identifiants invalides" });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,  
    };

    res.json({
      message: "Connecté",
      user: req.session.user,
    });
  } catch (err) {
    console.error("Error in login:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Déconnecté" });
  });
}
// Récupérer les infos de l'utilisateur connecté
exports.me = (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "Non connecté" });
  }

  res.json({
    user: req.session.user,
  });
};
exports.isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    return true;
  }


  res.status(401).json({ error: "Non connecté" });
};

exports.whoIsAuthenticated = (req, res) => {
  if (req.session.user) {
    return res.json({ authenticated: true, user: req.session.user });
  }
  res.json({ authenticated: false });
};
