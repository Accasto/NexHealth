const bcrypt = require("bcryptjs");
const { pool } = require("../db/connection");
const { asyncHandler } = require("../utils/asyncHandler");
const { validarSenhaForte, obterErroSenhaFraca } = require("../utils/authSecurity");

const exportarDados = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const [conta, fisica, agenda, emocional, ia] = await Promise.all([
        pool.query(
            "SELECT id, name, email, created_at FROM users WHERE id = $1",
            [userId],
        ),
        pool.query(
            "SELECT * FROM saude_fisica WHERE user_id = $1 ORDER BY data",
            [userId],
        ),
        pool.query(
            "SELECT * FROM agenda WHERE user_id = $1 ORDER BY data_hora",
            [userId],
        ),
        pool.query(
            "SELECT * FROM saude_emocional WHERE user_id = $1 ORDER BY data",
            [userId],
        ),
        pool.query(
            "SELECT * FROM ia_mensagens WHERE user_id = $1 ORDER BY created_at",
            [userId],
        ),
    ]);

    if (conta.rows.length === 0) {
        return res.status(404).json({ error: "Conta não encontrada." });
    }

    res.setHeader(
        "Content-Disposition",
        'attachment; filename="meus-dados-nexhealth.json"',
    );
    res.json({
        geradoEm: new Date().toISOString(),
        titular: conta.rows[0],
        saudeFisica: fisica.rows,
        agenda: agenda.rows,
        saudeEmocional: emocional.rows,
        conversasAssistente: ia.rows,
    });
});

const excluirConta = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const { password } = req.body;

    const resultado = await pool.query(
        "SELECT password_hash FROM users WHERE id = $1",
        [userId],
    );

    if (resultado.rows.length === 0) {
        return res.status(404).json({ error: "Conta não encontrada." });
    }

    const senhaValida = await bcrypt.compare(
        password,
        resultado.rows[0].password_hash,
    );

    if (!senhaValida) {
        return res.status(401).json({ error: "Senha incorreta." });
    }

    await pool.query("DELETE FROM users WHERE id = $1", [userId]);

    res.status(204).send();
});

const alterarSenha = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const { senhaAtual, novaSenha } = req.body;

    if (!validarSenhaForte(novaSenha)) {
        return res.status(400).json({ error: obterErroSenhaFraca() });
    }

    const resultado = await pool.query(
        "SELECT password_hash FROM users WHERE id = $1",
        [userId],
    );

    if (resultado.rows.length === 0) {
        return res.status(404).json({ error: "Conta não encontrada." });
    }

    const senhaValida = await bcrypt.compare(
        senhaAtual,
        resultado.rows[0].password_hash,
    );

    if (!senhaValida) {
        return res.status(401).json({ error: "Senha atual incorreta." });
    }

    const novoHash = await bcrypt.hash(novaSenha, 12);
    await pool.query(
        "UPDATE users SET password_hash = $1, tentativas_falhas = 0 WHERE id = $2",
        [novoHash, userId],
    );

    res.json({ mensagem: "Senha alterada com sucesso." });
});

const alterarEmail = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const { senhaAtual, novoEmail } = req.body;
    const emailNormalizado = novoEmail.trim().toLowerCase();

    const resultado = await pool.query(
        "SELECT password_hash FROM users WHERE id = $1",
        [userId],
    );

    if (resultado.rows.length === 0) {
        return res.status(404).json({ error: "Conta não encontrada." });
    }

    const senhaValida = await bcrypt.compare(
        senhaAtual,
        resultado.rows[0].password_hash,
    );

    if (!senhaValida) {
        return res.status(401).json({ error: "Senha incorreta." });
    }

    const emailExiste = await pool.query(
        "SELECT id FROM users WHERE email = $1 AND id != $2",
        [emailNormalizado, userId],
    );
    if (emailExiste.rows.length > 0) {
        return res.status(409).json({ error: "Já existe uma conta com esse e-mail." });
    }

    const atualizado = await pool.query(
        "UPDATE users SET email = $1 WHERE id = $2 RETURNING id, name, email",
        [emailNormalizado, userId],
    );

    res.json({ mensagem: "E-mail atualizado com sucesso.", user: atualizado.rows[0] });
});

module.exports = { exportarDados, excluirConta, alterarSenha, alterarEmail };
