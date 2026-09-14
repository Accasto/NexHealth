const { errorHandler } = require('../errorHandler');

describe('Error Handler Middleware', () => {
  let res;
  let next;

  beforeEach(() => {
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  test('trata erro com status definido', () => {
    const error = new Error('Teste de erro');
    error.status = 400;

    errorHandler(error, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Teste de erro',
    });
  });

  test('retorna 500 quando status não está definido', () => {
    const error = new Error('Erro desconhecido');

    errorHandler(error, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Erro interno do servidor.',
    });
  });

  test('trata erro com mensagem customizada', () => {
    const error = new Error('Email já cadastrado');
    error.status = 409;

    errorHandler(error, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Email já cadastrado',
    });
  });

  test('trata erro 401 Unauthorized', () => {
    const error = new Error('Token inválido');
    error.status = 401;

    errorHandler(error, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Token inválido',
    });
  });

  test('trata erro 404 Not Found', () => {
    const error = new Error('Recurso não encontrado');
    error.status = 404;

    errorHandler(error, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Recurso não encontrado',
    });
  });
});
