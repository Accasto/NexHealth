const { Router } = require("express");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const { limiterIA } = require("../middleware/rateLimiters");
const { listarMensagens, limparMensagens, conversar } = require("../controllers/ia.controller");

const router = Router();

router.use(authGuard);

router.get("/mensagens", listarMensagens);
router.delete("/mensagens", limparMensagens);

router.post(
  "/mensagem",
  limiterIA,
  [
    body("mensagem")
      .trim()
      .isLength({ min: 1, max: 2000 })
      .withMessage("mensagem deve ter entre 1 e 2000 caracteres."),
  ],
  validate,
  conversar,
);

module.exports = router;
