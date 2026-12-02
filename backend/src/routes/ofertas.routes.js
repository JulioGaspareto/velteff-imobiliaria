const { Router } = require('express');
const controller = require('../controllers/ofertas.controller');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');

const router = Router();

router.post('/', controller.criar);
router.get('/', autenticar, autorizar('admin', 'corretor'), controller.listar);

module.exports = router;
