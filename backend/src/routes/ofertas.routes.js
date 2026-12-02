const { Router } = require('express');
const controller = require('../controllers/ofertas.controller');
const autenticar = require('../middlewares/autenticar');

const router = Router();

router.post('/', controller.criar);
router.get('/', autenticar, controller.listar);

module.exports = router;
