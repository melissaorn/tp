const { Bouquet, Fleur, User } = require("../models");

// Récupérer tous les bouquets
exports.findAll = async (req, res) => {
  try {
    const bouquets = await Bouquet.findAll({
      include: [
        { model: Fleur, as: "fleurs" },
        { model: User, as: "likers" }
      ]
    });

    const userId = req.session.user ? req.session.user.id : null;

    const result = bouquets.map(b => {
      const bouquetJSON = b.toJSON();
      bouquetJSON.liked = userId ? b.likers.some(u => u.id === userId) : false;
      return bouquetJSON;
    });

    res.json(result);
  } catch (err) {
    console.error("Error fetching bouquets:", err);
    res.status(500).json({ error: err.message });
  }
};

// Like / Unlike bouquet
exports.like = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ error: "Non connecté" });
    }

    const userId = req.session.user.id;
    const bouquetId = parseInt(req.params.id);

    const bouquet = await Bouquet.findByPk(bouquetId, {
      include: [
        { model: User, as: "likers" },
        { model: Fleur, as: "fleurs" }
      ]
    });

    if (!bouquet) return res.status(404).json({ error: "Bouquet non trouvé" });

    const alreadyLiked = bouquet.likers.some(u => u.id === userId);

    if (alreadyLiked) {
      await bouquet.removeLiker(userId);
      bouquet.likes = (bouquet.likes || 1) - 1;
    } else {
      await bouquet.addLiker(userId);
      bouquet.likes = (bouquet.likes || 0) + 1;
    }

    await bouquet.save();

    const updated = await Bouquet.findByPk(bouquetId, {
      include: [
        { model: Fleur, as: "fleurs" },
        { model: User, as: "likers" }
      ]
    });

    const liked = updated.likers.some(u => u.id === userId);
    res.json({ ...updated.toJSON(), liked });

  } catch (err) {
    console.error("Error in like/unlike bouquet:", err);
    res.status(500).json({ error: err.message });
  }
};

// Backoffice : démarrer un brouillon de bouquet
exports.startDraft = async (req, res) => {
  try {
    const draft = await Bouquet.create({ name: "Nouveau bouquet", likes: 0 });
    res.json(draft);
  } catch (err) {
    console.error("Error starting draft:", err);
    res.status(500).json({ error: err.message });
  }
};

// Ajouter une fleur à un brouillon
exports.addFlowerToDraft = async (req, res) => {
  try {
    const { bouquetId, fleurId } = req.body;

    const bouquet = await Bouquet.findByPk(bouquetId);
    if (!bouquet) return res.status(404).json({ error: "Bouquet non trouvé" });

    const fleur = await Fleur.findByPk(fleurId);
    if (!fleur) return res.status(404).json({ error: "Fleur non trouvée" });

    await bouquet.addFleur(fleur);
    res.json({ message: "Fleur ajoutée au bouquet" });
  } catch (err) {
    console.error("Error adding flower to draft:", err);
    res.status(500).json({ error: err.message });
  }
};

// Terminer le brouillon
exports.finishDraft = async (req, res) => {
  try {
    const { bouquetId, name } = req.body;

    const bouquet = await Bouquet.findByPk(bouquetId);
    if (!bouquet) return res.status(404).json({ error: "Bouquet non trouvé" });

    bouquet.name = name || bouquet.name;
    await bouquet.save();
    res.json(bouquet);
  } catch (err) {
    console.error("Error finishing draft:", err);
    res.status(500).json({ error: err.message });
  }
};
