const express = require('express');
const { subscribeToNewsletter } = require('./newsletter.controller');

const router = express.Router();

router.post('/', subscribeToNewsletter);

module.exports = router;
