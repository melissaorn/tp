const { User } = require("../models");

exports.findAll = async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (err) {
    console.error("Error in findAll users:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.findById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    res.json(user);
  } catch (err) {
    console.error("ekej", err);
    res.status(500).json({ error: err.message });
  }
}