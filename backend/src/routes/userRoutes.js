const express = require('express');
const router = express.Router();
const { getMe, updateMe, getUsers, removeUser } = require('../controllers/userController');
const authenticate = require('../middlewares/authenticate');
const authorizeRole = require('../middlewares/authorizeRole');

router.get('/me', authenticate, getMe);
router.put('/me', authenticate, updateMe);
router.get('/', authenticate, authorizeRole('admin'), getUsers);
router.delete('/:id', authenticate, authorizeRole('admin'), removeUser);

module.exports = router;
