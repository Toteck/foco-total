const Joi = require('joi');

// Middleware de validação centralizado
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Retorna todos os erros, não apenas o primeiro
      stripUnknown: true, // Remove campos não definidos no schema
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        error: 'Erro de validação',
        details: errors
      });
    }

    // Substitui req.body pelos valores validados e sanitizados
    req.body = value;
    next();
  };
};

module.exports = validate;
