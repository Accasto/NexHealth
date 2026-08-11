const env = require("../config/env");

function notFoundHandler(req, res) {
    res.status(404).json({ error: "Rota não encontrada." });
}

function errorHandler(err, req, res, next) {
    const status = err.status || 500;
    if (!env.isProduction) {
        console.error(err);
    }
    res.status(status).json({
        error: status === 500 ? "Erro interno do servidor." : err.message,
    });
}

module.exports = { notFoundHandler, errorHandler };