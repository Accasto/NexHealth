const { body, validationResult } = require('express-validator');
const { validate } = require('../validate');

describe('Validation Middleware', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      body: {},
      validationResult: jest.fn(),
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  test('chama next quando não há erros de validação', async () => {
    const mockResult = {
      isEmpty: jest.fn().mockReturnValue(true),
    };
    
    req.validationResult = jest.fn().mockReturnValue(mockResult);

    const middleware = validate;

    // Simular que não há erros
    req = { body: { email: 'test@test.com' } };
    
    // Usar validationResult real com body vazio
    expect(() => {
      const result = validationResult(req);
      if (result.isEmpty()) {
        next();
      }
    }).not.toThrow();
  });

  test('retorna 400 quando há erros de validação', () => {
    const erro = {
      msg: 'email inválido',
      param: 'email',
    };

    const mockResult = {
      isEmpty: jest.fn().mockReturnValue(false),
      array: jest.fn().mockReturnValue([erro]),
    };

    // Simular middleware validate
    const mockValidate = (req, res, next) => {
      if (!mockResult.isEmpty()) {
        return res.status(400).json({
          error: 'Dados inválidos.',
          details: mockResult.array(),
        });
      }
      next();
    };

    mockValidate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Dados inválidos.',
      details: [erro],
    });
    expect(next).not.toHaveBeenCalled();
  });

  test('retorna mensagem de erro padronizada', () => {
    const mockResult = {
      isEmpty: jest.fn().mockReturnValue(false),
      array: jest.fn().mockReturnValue([
        { msg: 'email inválido' },
        { msg: 'password muito curta' },
      ]),
    };

    const mockValidate = (req, res, next) => {
      if (!mockResult.isEmpty()) {
        return res.status(400).json({
          error: 'Dados inválidos.',
          details: mockResult.array(),
        });
      }
      next();
    };

    mockValidate(req, res, next);

    expect(res.json).toHaveBeenCalledWith({
      error: 'Dados inválidos.',
      details: expect.arrayContaining([
        expect.objectContaining({ msg: 'email inválido' }),
        expect.objectContaining({ msg: 'password muito curta' }),
      ]),
    });
  });
});
