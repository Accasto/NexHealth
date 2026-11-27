const { Router } = require("express");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const { limiterIA } = require("../middleware/rateLimiters");
const {
  listarNotificacoes,
  gerarRelatorioDiario,
} = require("../controllers/notificacoes.controller");

const router = Router();

router.use(authGuard);

router.get("/", listarNotificacoes);
router.post(
  "/relatorio-diario",
  limiterIA,
  [
    body("data")
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage("data deve estar no formato AAAA-MM-DD.")
      .custom((valor) => {
        const data = new Date(`${valor}T00:00:00.000Z`);
        return (
          !Number.isNaN(data.getTime()) &&
          data.toISOString().slice(0, 10) === valor
        );
      })
      .withMessage("data inválida."),
    body("timeZone")
      .optional()
      .isString()
      .isLength({ min: 1, max: 80 })
      .bail()
      .custom((valor) => {
        try {
          new Intl.DateTimeFormat("pt-BR", { timeZone: valor });
          return true;
        } catch {
          return false;
        }
      })
      .withMessage("timeZone inválido."),
  ],
  validate,
  gerarRelatorioDiario,
);

module.exports = router;
