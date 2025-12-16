const { Fleur, Bouquet } = require("../models");

// ===============================
// TOUTES LES FLEURS
// ===============================
exports.findAll = async (req, res) => {
  try {
    const fleurs = await Fleur.findAll({
      include: [{ model: Bouquet, as: "bouquet" }],
      order: [["id", "ASC"]],
    });

    // ❌ Si NON authentifié → masquer les prix
    if (!req.user) {
      const filtered = fleurs.map((f) => ({
        id: f.id,
        nom: f.nom,
        couleur: f.couleur,
        bouquet: f.bouquet
          ? {
              id: f.bouquet.id,
              nom: f.bouquet.nom,
              image: f.bouquet.image,
            }
          : null,
      }));

      return res.json(filtered);
    }

    // ✅ Si authentifié → tout renvoyer
    res.json(fleurs);
  } catch (err) {
    console.error("Error in findAll fleurs:", err);
    res.status(500).json({ error: err.message });
  }
};
