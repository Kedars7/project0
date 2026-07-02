const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController.js');

router.post('/', clientController.createClient);
router.get('/:clientId', clientController.getClient);
router.put('/:clientId', clientController.updateClient);
router.delete('/:clientId', clientController.deleteClient);

module.exports = router;