const { Router } = require("express");
const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const {
  registrar,
  login,
  me,
  esqueciSenha,
  redefinirSenha,
} = require("../controllers/auth.controller");

const router = Router();

const limiterSensivel = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." },
});

router.post(
  "/register",
  limiterSensivel,
  [
    body("name").trim().notEmpty().withMessage("name é obrigatório."),
    body("email").isEmail().withMessage("email inválido."),
    body("password")
      .isLength({ min: 6, max: 16 })
      .withMessage("password deve ter entre 6 e 16 caracteres."),
  ],
  validate,
  registrar,
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("email inválido."),
    body("password").notEmpty().withMessage("password é obrigatório."),
  ],
  validate,
  login,
);

router.post(
  "/esqueci-senha",
  limiterSensivel,
  [body("email").isEmail().withMessage("email inválido.")],
  validate,
  esqueciSenha,
);

router.post(
  "/redefinir-senha",
  limiterSensivel,
  [
    body("token").notEmpty().withMessage("token é obrigatório."),
    body("novaSenha")
      .isLength({ min: 6, max: 16 })
      .withMessage("novaSenha deve ter entre 6 e 16 caracteres."),
  ],
  validate,
  redefinirSenha,
);

router.get("/me", authGuard, me);

module.exports = router;
