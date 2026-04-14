const { findUserById, updateUser, getAllUsers, deleteUser } = require('../models/userModel');

const getMe = async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

const updateMe = async (req, res) => {
  try {
    const { nom, bio, competences } = req.body;
    const profil = await updateUser(req.user.id, nom, bio, competences);
    res.json({ message: 'Profil mis à jour', profil });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

const removeUser = async (req, res) => {
  try {
    await deleteUser(req.params.id);
    res.json({ message: 'Utilisateur supprimé' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

module.exports = { getMe, updateMe, getUsers, removeUser };
