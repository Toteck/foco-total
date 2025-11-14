const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    //Se não tiver token no header
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }

    //Pegar token do header
    const token = authHeader.split(' ')[1];

    //Verificar token com a chave secreta
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //Salvar dados do usuário no req.user
    req.user = { id: decoded.userId };

    next();
  } catch (err) {
    console.error('❌ Erro de autenticação:', err.message);
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
};

module.exports = { protect };
