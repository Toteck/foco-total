const validate = require('../../middlewares/validate');
const { registerSchema } = require('../../validations/authSchemas');

describe('Validate Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  it('deve passar validação com dados corretos', () => {
    req.body = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'senha123'
    };

    const middleware = validate(registerSchema);
    middleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('deve retornar erro 400 com dados inválidos', () => {
    req.body = {
      name: 'T',
      email: 'invalid-email',
      password: '123'
    };

    const middleware = validate(registerSchema);
    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('deve remover campos não definidos no schema', () => {
    req.body = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'senha123',
      extraField: 'should be removed'
    };

    const middleware = validate(registerSchema);
    middleware(req, res, next);

    expect(req.body).not.toHaveProperty('extraField');
    expect(next).toHaveBeenCalled();
  });
});
