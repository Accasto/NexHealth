const { Router } = require("express");
const { body, param } = require("express-validator");
const { validate } = require("../middleware/validate");
const { listar, criar, remover } = require("../controllers/fisica.controller");

const router = Router();

router.get("/", listar);

router.post(
    "/",
    [
        body("data")
            .isISO8601()
            .withMessage("data deve estar no formato AAAA-MM-DD."),
        body("sono_horas")
            .optional({ nullable: true })
            .isFloat({ min: 0, max: 24 })
            .withMessage("sono_horas deve estar entre 0 e 24."),
        body("agua_litros")
            .optional({ nullable: true })
            .isFloat({ min: 0, max: 20 })
            .withMessage("agua_litros deve estar entre 0 e 20."),
        body("passos")
            .optional({ nullable: true })
            .isInt({ min: 0 })
            .withMessage("passos deve ser um número inteiro positivo."),
        body("peso_kg")
            .optional({ nullable: true })
            .isFloat({ min: 0, max: 400 })
            .withMessage("peso_kg deve estar entre 0 e 400."),
        body("observacoes")
            .optional({ nullable: true })
            .isString()
            .isLength({ max: 500 })
            .withMessage("observacoes deve ter no máximo 500 caracteres."),
    ],
    validate,
    criar,
);

router.delete(
    "/:id",
    [param("id").isInt().withMessage("id inválido.")],
    validate,
    remover,
);

module.exports = router;
