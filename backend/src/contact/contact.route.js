const express = require('express');
const verifyAdminToken = require('../middleware/verifyAdminToken');
const { createContactMessage, getContactMessages } = require('./contact.controller');

const router = express.Router();

router.post('/', createContactMessage);
router.get('/admin', verifyAdminToken, getContactMessages);

module.exports = router;