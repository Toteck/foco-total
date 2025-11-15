const Joi = require('joi');

// Schema de validação para criação de tarefa
const createTaskSchema = Joi.object({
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
  
  status: Joi.string()
    .valid('PENDING', 'COMPLETED')
    .default('PENDING')
    .messages({
      'any.only': 'Status deve ser PENDING ou COMPLETED'
    }),
  
  dueDate: Joi.date()
    .iso()
    .allow(null)
    .messages({
      'date.format': 'Data deve estar no formato ISO 8601',
      'date.base': 'Data inválida'
    }),
  
  goalId: Joi.string()
    .uuid()
    .allow(null)
    .messages({
      'string.guid': 'ID da meta inválido'
    })
});

// Schema de validação para atualização de tarefa
const updateTaskSchema = Joi.object({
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
  
  status: Joi.string()
    .valid('PENDING', 'COMPLETED')
    .messages({
      'any.only': 'Status deve ser PENDING ou COMPLETED'
    }),
  
  dueDate: Joi.date()
    .iso()
    .allow(null)
    .messages({
      'date.format': 'Data deve estar no formato ISO 8601',
      'date.base': 'Data inválida'
    }),
  
  goalId: Joi.string()
    .uuid()
    .allow(null)
    .messages({
      'string.guid': 'ID da meta inválido'
    })
}).min(1).messages({
  'object.min': 'Pelo menos um campo deve ser fornecido para atualização'
});

module.exports = {
  createTaskSchema,
  updateTaskSchema
};
