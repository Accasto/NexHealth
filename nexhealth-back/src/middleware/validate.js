const { validationResult } = require("express-validator");

function validate(req, res, next) {
    const result = validationResult(req);
    if (result.isEmpty()) {
        return next();
    }

    const errors = result.array().map((error) => ({
        campo: error.path,
        mensagem: error.msg,
    }));

    res.status(400).json({ error: "Dados inválidos.", detalhes: errors });
}

module.exports = { validate };
