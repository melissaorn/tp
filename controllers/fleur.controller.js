const { Fleur, Bouquet } = require("../models");

exports.findAll = async (req, res) => {
  try {
    const fleurs = await Fleur.findAll({
      include: [{ model: Bouquet, as: "bouquet" }],
      order: [["id", "ASC"]],
    });
    res.json(fleurs);
  } catch (err) {
    console.error("Error in findAll fleurs:", err);
    res.status(500).json({ error: err.message });
  }
};
