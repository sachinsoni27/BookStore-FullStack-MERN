const express = require('express');
const verifyAdminToken = require('../middleware/verifyAdminToken');
const { createCustomerAccount } = require('./adminUser.controller');

const router = express.Router();

router.post('/', verifyAdminToken, createCustomerAccount);

module.exports = router;
