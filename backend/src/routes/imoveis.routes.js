const { Router } = require('express');
const controller = require('../controllers/imoveis.controller');
const autenticar = require('../middlewares/autenticar');
const uploadFotos = require('../middlewares/uploadFotos');

const router = Router();

router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.post('/', autenticar, uploadFotos, controller.criar);

module.exports = router;
