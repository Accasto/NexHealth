const { Router } = require("express");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const {
    exportarDados,
    excluirConta,
    alterarSenha,
    alterarEmail,
} = require("../controllers/conta.controller");

const router = Router();

router.use(authGuard);

router.get("/dados", exportarDados);

router.patch(
    "/email",
    [
        body("senhaAtual").notEmpty().withMessage("senhaAtual é obrigatória."),
        body("novoEmail").isEmail().withMessage("novoEmail inválido."),
    ],
    validate,
    alterarEmail,
);

router.patch(
    "/senha",
    [
        body("senhaAtual").notEmpty().withMessage("senhaAtual é obrigatória."),
        body("novaSenha").notEmpty().withMessage("novaSenha é obrigatória."),
    ],
    validate,
    alterarSenha,
);

router.delete(
    "/",
    [body("password").notEmpty().withMessage("password é obrigatório.")],
    validate,
    excluirConta,
);

module.exports = router;
