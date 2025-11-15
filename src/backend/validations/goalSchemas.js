const Joi = require('joi');

// Schema de validação para criação de meta
const createGoalSchema = Joi.object({
  title: Joi.string()
    .min(1)
    .required()
    .trim()
    .messages({
      'string.empty': 'Título é obrigatório',
      'string.min': 'Título não pode estar vazio',
      'any.required': 'Título é obrigatório'
    }),
  
  description: Joi.string()
    .allow(null, '')
    .trim(),
  
  target: Joi.number()
    .integer()
    .min(0)
    .default(0)
    .messages({
      'number.base': 'Meta deve ser um número',
      'number.integer': 'Meta deve ser um número inteiro',
      'number.min': 'Meta deve ser maior ou igual a 0'
    }),
  
  deadline: Joi.date()
    .iso()
    .allow(null)
    .messages({
      'date.format': 'Data deve estar no formato ISO 8601',
      'date.base': 'Data inválida'
    })
});

// Schema de validação para atualização de meta
const updateGoalSchema = Joi.object({
  title: Joi.string()
    .min(1)
    .trim()
    .messages({
      'string.empty': 'Título não pode estar vazio',
      'string.min': 'Título não pode estar vazio'
    }),
  
  description: Joi.string()
    .allow(null, '')
    .trim(),
  
  target: Joi.number()
    .integer()
    .min(0)
    .messages({
      'number.base': 'Meta deve ser um número',
      'number.integer': 'Meta deve ser um número inteiro',
      'number.min': 'Meta deve ser maior ou igual a 0'
    }),
  
  current: Joi.number()
    .integer()
    .min(0)
    .messages({
      'number.base': 'Progresso deve ser um número',
      'number.integer': 'Progresso deve ser um número inteiro',
      'number.min': 'Progresso deve ser maior ou igual a 0'
    }),
  
  deadline: Joi.date()
    .iso()
    .allow(null)
    .messages({
      'date.format': 'Data deve estar no formato ISO 8601',
      'date.base': 'Data inválida'
    }),
  
  completed: Joi.boolean()
    .messages({
      'boolean.base': 'Completed deve ser um valor booleano'
    })
}).min(1).messages({
  'object.min': 'Pelo menos um campo deve ser fornecido para atualização'
});

module.exports = {
  createGoalSchema,
  updateGoalSchema
};
