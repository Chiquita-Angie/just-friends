// Route publik di bawah /api — bisa diakses tanpa login.
const express = require('express');
const { wrap } = require('../middleware');
const publicController = require('../controllers/public.controller');

const router = express.Router();

router.get('/', publicController.apiInfo);
router.get('/health', wrap(publicController.health));
router.get('/products', wrap(publicController.listProducts));
router.get('/settings', wrap(publicController.getSettings));
router.get('/booth', wrap(publicController.getBooth));

module.exports = router;
