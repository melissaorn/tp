const { Bouquet, Fleur, User } = require("../models");

// ===============================
// TOUS LES BOUQUETS
// ===============================
exports.findAll = async (req, res) => {
  try {
    const bouquets = await Bouquet.findAll({
      include: [
        { model: User, as: "likers", attributes: ["id", "username"] },
        {
          model: Fleur,
          as: "fleurs",
          attributes: req.user
            ? ["id", "nom", "couleur", "prix"]
            : ["id", "nom", "couleur"], // ❌ prix masqué si non connecté
        },
      ],
      order: [["id", "ASC"]],
    });

    // ❌ likes masqués si non authentifié
    if (!req.user) {
      const filtered = bouquets.map((b) => ({
        id: b.id,
        nom: b.nom,
        descr: b.descr,
        image: b.image,
        nbFleurs: b.nbFleurs,
        fleurs: b.fleurs,
      }));
      return res.json(filtered);
    }

    res.json(bouquets);
  } catch (err) {
    console.error("Error in findAll bouquets:", err);
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// LIKE / UNLIKE (JWT)
// ===============================
exports.like = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Non connecté" });
    }

    const bouquetId = parseInt(req.params.id);

    const bouquet = await Bouquet.findByPk(bouquetId, {
      include: [{ model: User, as: "likers" }],
    });

    if (!bouquet) {
      return res.status(404).json({ error: "Bouquet non trouvé" });
    }

    const alreadyLiked = await bouquet.hasLiker(req.user.id);

    if (alreadyLiked) {
      await bouquet.removeLiker(req.user.id);
    } else {
      await bouquet.addLiker(req.user.id);
    }

    const likesCount = await bouquet.countLikers();
    const liked = await bouquet.hasLiker(req.user.id);

    res.json({ likesCount, liked });
  } catch (err) {
    console.error("Error in like bouquet:", err);
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// CRÉER UN BOUQUET (JWT)
// ===============================
exports.finishDraft = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Non connecté" });
    }

    const { nom, descr, image, fleurs } = req.body;

    const bouquet = await Bouquet.create({
      nom,
      descr,
      image,
      nbFleurs: fleurs.length,
      likes: 0,
      userId: req.user.id, // 🔐 propriétaire
    });

    for (const f of fleurs) {
      await Fleur.create({
        nom: f.nom,
        couleur: f.couleur,
        prix: f.prix,
        bouquetId: bouquet.id,
      });
    }

    const saved = await Bouquet.findByPk(bouquet.id, {
      include: [{ model: Fleur, as: "fleurs" }],
    });

    res.json({ message: "Bouquet créé", bouquet: saved });
  } catch (err) {
    console.error("Error in finishDraft:", err);
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// SUPPRIMER BOUQUET (JWT)
// ===============================
exports.deleteBouquet = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Non connecté" });
  }

  const bouquet = await Bouquet.findByPk(req.params.id);

  if (!bouquet) {
    return res.status(404).json({ error: "Bouquet non trouvé" });
  }

  if (bouquet.userId !== req.user.id) {
    return res.status(403).json({ error: "Action interdite" });
  }

  await bouquet.destroy();
  res.json({ message: "Bouquet supprimé" });
};

// ===============================
// BOUQUETS DE L'UTILISATEUR
// ===============================
exports.findMine = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Non connecté" });
  }

  const bouquets = await Bouquet.findAll({
    where: { userId: req.user.id },
    include: [{ model: Fleur, as: "fleurs" }],
  });

  res.json(bouquets);
};

// ===============================
// DÉTAIL BOUQUET
// ===============================
exports.findById = async (req, res) => {
  const bouquet = await Bouquet.findByPk(req.params.id, {
    include: [{ model: Fleur, as: "fleurs" }],
  });

  if (!bouquet) {
    return res.status(404).json({ error: "Bouquet non trouvé" });
  }

  res.json(bouquet);
};

// ===============================
// MODIFIER BOUQUET (JWT)
// ===============================
exports.updateBouquet = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Non connecté" });
  }

  const bouquet = await Bouquet.findByPk(req.params.id);

  if (!bouquet) {
    return res.status(404).json({ error: "Bouquet non trouvé" });
  }

  if (bouquet.userId !== req.user.id) {
    return res.status(403).json({ error: "Action interdite" });
  }

  const { nom, descr, image } = req.body;

  bouquet.nom = nom;
  bouquet.descr = descr;
  bouquet.image = image;

  await bouquet.save();
  res.json(bouquet);
};

// ===============================
// UTILISATEURS QUI ONT LIKÉ
// ===============================
exports.getLikers = async (req, res) => {
  try {
    const bouquet = await Bouquet.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "likers",
          attributes: ["username", "email"],
        },
      ],
    });

    if (!bouquet) {
      return res.status(404).json({ error: "Bouquet non trouvé" });
    }

    res.json({ likers: bouquet.likers });
  } catch (err) {
    console.error("Error in getLikers:", err);
    res.status(500).json({ error: err.message });
  }
};
