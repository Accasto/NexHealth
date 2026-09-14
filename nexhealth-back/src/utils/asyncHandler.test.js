const asyncHandler = require('./asyncHandler');

describe('Async Handler Utility', () => {
  test('executa função async sem erros', async () => {
    const fn = jest.fn().mockResolvedValue('sucesso');
    const handler = asyncHandler(fn);

    const req = {};
    const res = {};
    const next = jest.fn();

    await handler(req, res, next);

    expect(fn).toHaveBeenCalledWith(req, res, next);
    expect(next).not.toHaveBeenCalled();
  });

  test('chama next com erro quando função async falha', async () => {
    const error = new Error('Erro simulado');
    const fn = jest.fn().mockRejectedValue(error);
    const handler = asyncHandler(fn);

    const req = {};
    const res = {};
    const next = jest.fn();

    await handler(req, res, next);

    expect(fn).toHaveBeenCalledWith(req, res, next);
    expect(next).toHaveBeenCalledWith(error);
  });

  test('passa argumentos corretos para função original', async () => {
    const fn = jest.fn().mockResolvedValue(undefined);
    const handler = asyncHandler(fn);

    const req = { body: { teste: 'dados' } };
    const res = { status: 200 };
    const next = jest.fn();

    await handler(req, res, next);

    expect(fn).toHaveBeenCalledWith(req, res, next);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('não interfere com retorno da função original', async () => {
    const esperado = { id: 1, name: 'Teste' };
    const fn = jest.fn().mockResolvedValue(esperado);
    const handler = asyncHandler(fn);

    const req = {};
    const res = {};
    const next = jest.fn();

    const resultado = await handler(req, res, next);

    expect(resultado).toEqual(esperado);
  });
});
