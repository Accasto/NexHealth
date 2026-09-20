const { Router } = require("express");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const { limiterSensivel } = require("../middleware/rateLimiters");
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
    limiterSensivel,
    [
        body("senhaAtual").isString().notEmpty().withMessage("senhaAtual é obrigatória."),
        body("novoEmail").isString().isEmail().withMessage("novoEmail inválido."),
    ],
    validate,
    alterarEmail,
);

router.patch(
    "/senha",
    limiterSensivel,
    [
        body("senhaAtual").isString().notEmpty().withMessage("senhaAtual é obrigatória."),
        body("novaSenha").isString().notEmpty().withMessage("novaSenha é obrigatória."),
    ],
    validate,
    alterarSenha,
);

router.delete(
    "/",
    limiterSensivel,
    [body("password").isString().notEmpty().withMessage("password é obrigatório.")],
    validate,
    excluirConta,
);

module.exports = router;
