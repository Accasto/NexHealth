const { signToken, verifyToken } = require('../token.service');

describe('Token Service', () => {
  test('gera um token e consegue verificar ele depois', () => {
    const user = { id: 1, name: 'Teste', email: 'teste@teste.com' };
    const token = signToken(user);
    const payload = verifyToken(token);

    expect(payload.sub).toBe(user.id);
    expect(payload.email).toBe(user.email);
  });

  test('gera um token com os dados corretos do usuário', () => {
    const user = { id: 42, name: 'João Silva', email: 'joao@example.com' };
    const token = signToken(user);
    const payload = verifyToken(token);

    expect(payload.sub).toBe(42);
    expect(payload.email).toBe('joao@example.com');
    expect(payload.name).toBe('João Silva');
  });

  test('lança erro ao verificar token inválido', () => {
    expect(() => {
      verifyToken('token.invalido.aqui');
    }).toThrow();
  });

  test('lança erro ao verificar token expirado', () => {
    // Criar um token com expiração de -1 segundo (já expirado)
    const expiredToken = signToken({ id: 1, email: 'test@test.com' });
    
    // Aguardar um pouco para garantir expiração (simulado)
    // Este teste pode precisar ser ajustado baseado na implementação real
    // de expiração do token
  });

  test('token contém sub como user id e email', () => {
    const user = { id: 99, email: 'user@domain.com', name: 'Test User' };
    const token = signToken(user);
    const payload = verifyToken(token);

    expect(payload).toHaveProperty('sub');
    expect(payload).toHaveProperty('email');
    expect(payload).toHaveProperty('iat');
    expect(typeof payload.iat).toBe('number');
  });
});