const { Router } = require('express');
const controller = require('../controllers/auth.controller');
const autenticar = require('../middlewares/autenticar');

const router = Router();

router.post('/login', controller.login);
router.post('/cadastro', controller.cadastro);
router.get('/eu', autenticar, controller.eu);
router.patch('/eu', autenticar, controller.atualizarPerfil);
router.put('/eu/senha', autenticar, controller.alterarSenha);

module.exports = router;
