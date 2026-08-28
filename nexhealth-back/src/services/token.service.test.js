const { signToken, verifyToken } = require('./token.service');

test('gera um token e consegue verificar ele depois', () => {
    const user = { id: 1, name: 'Teste', email: 'teste@teste.com' };
    const token = signToken(user);
    const payload = verifyToken(token);

    expect(payload.sub).toBe(user.id);
    expect(payload.email).toBe(user.email);
});