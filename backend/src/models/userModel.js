const pool = require('../config/db');

const createUser = async (nom, email, passwordHash, role) => {
  const result = await pool.query(
    'INSERT INTO users (nom, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING *',
    [nom, email, passwordHash, role]
  );
  return result.rows[0];
};

const findUserByEmail = async (email) => {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0];
};

const findUserById = async (id) => {
  const result = await pool.query(
    'SELECT id, nom, email, role, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0];
};

const updateUser = async (id, nom, bio, competences) => {
  const result = await pool.query(
    `INSERT INTO profils (user_id, bio, competences)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id) DO UPDATE
     SET bio = $2, competences = $3, updated_at = NOW()
     RETURNING *`,
    [id, bio, competences]
  );
  return result.rows[0];
};

const getAllUsers = async () => {
  const result = await pool.query(
    'SELECT id, nom, email, role, created_at FROM users ORDER BY created_at DESC'
  );
  return result.rows;
};

const deleteUser = async (id) => {
  await pool.query('DELETE FROM users WHERE id = $1', [id]);
};

module.exports = { createUser, findUserByEmail, findUserById, updateUser, getAllUsers, deleteUser };
