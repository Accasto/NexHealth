const { authGuard } = require('./auth');
const { verifyToken } = require('../services/token.service');

jest.mock('../services/token.service');

describe('Auth Middleware', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      headers: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  test('retorna 401 quando não há header Authorization', () => {
    authGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Token não fornecido',
    });
    expect(next).not.toHaveBeenCalled();
  });

  test('retorna 401 quando Authorization header não começa com Bearer', () => {
    req.headers.authorization = 'Basic token123';

    authGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('retorna 401 quando token é inválido', () => {
    req.headers.authorization = 'Bearer token_invalido';
    verifyToken.mockImplementation(() => {
      throw new Error('Token inválido');
    });

    authGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Token inválido',
    });
    expect(next).not.toHaveBeenCalled();
  });

  test('chama next com user setado quando token é válido', () => {
    const payload = { sub: 1, email: 'test@test.com' };
    req.headers.authorization = 'Bearer token_valido';
    verifyToken.mockReturnValue(payload);

    authGuard(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual(payload);
    expect(res.status).not.toHaveBeenCalled();
  });

  test('extrai token corretamente do header Authorization', () => {
    const payload = { sub: 42, email: 'user@example.com' };
    req.headers.authorization = 'Bearer abc123def456';
    verifyToken.mockReturnValue(payload);

    authGuard(req, res, next);

    expect(verifyToken).toHaveBeenCalledWith('abc123def456');
    expect(req.user.sub).toBe(42);
    expect(next).toHaveBeenCalled();
  });

  test('trata Authorization header case-insensitive', () => {
    const payload = { sub: 1, email: 'test@test.com' };
    req.headers.Authorization = 'Bearer token123'; // Maiúscula
    verifyToken.mockReturnValue(payload);

    authGuard(req, res, next);

    expect(next).toHaveBeenCalled();
  });
});
