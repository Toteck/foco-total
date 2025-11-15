const jwt = require('jsonwebtoken');
const { protect } = require('../../middlewares/authMiddleware');

describe('Auth Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  it('deve passar com token válido', () => {
    const token = jwt.sign({ userId: 'test-user-id' }, process.env.JWT_SECRET || 'test-secret');
    req.headers.authorization = `Bearer ${token}`;

    protect(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toHaveProperty('id', 'test-user-id');
    expect(res.status).not.toHaveBeenCalled();
  });

  it('deve retornar erro 401 sem token', () => {
    protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token não fornecido' });
    expect(next).not.toHaveBeenCalled();
  });

  it('deve retornar erro 401 com token inválido', () => {
    req.headers.authorization = 'Bearer invalid-token';

    protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token inválido ou expirado' });
    expect(next).not.toHaveBeenCalled();
  });

  it('deve retornar erro 401 com formato de header incorreto', () => {
    req.headers.authorization = 'InvalidFormat token';

    protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token não fornecido' });
    expect(next).not.toHaveBeenCalled();
  });
});
