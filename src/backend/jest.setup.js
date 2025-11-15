// Configuração do Jest: carrega ambiente de teste sem expor segredos fixos
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Força o ambiente de testes
process.env.NODE_ENV = 'test';

// Prioriza variáveis existentes; tenta carregar .env.test se existir
const testEnvPath = path.resolve(__dirname, '.env.test');
const backendEnvPath = path.resolve(__dirname, '.env');
if (fs.existsSync(testEnvPath)) {
	dotenv.config({ path: testEnvPath });
} else if (fs.existsSync(backendEnvPath)) {
	// Carrega o .env padrão do backend (gitignore) se .env.test não existir
	dotenv.config({ path: backendEnvPath });
} else {
	// Último recurso: valores mínimos seguros (substituir via CI ou env local)
	if (!process.env.JWT_SECRET) process.env.JWT_SECRET = 'test-jwt-secret-placeholder';
	if (!process.env.DATABASE_URL) process.env.DATABASE_URL = 'postgresql://user:password@localhost:5432/test_db?schema=public';
}

// Oculta parte sensível da DATABASE_URL ao exibir em modo debug
if (process.env.DATABASE_URL) {
	const redacted = process.env.DATABASE_URL.replace(/:\w+@/, ':***@');
	// Só registra se estiver em modo debug verboso (defina JEST_DEBUG=1)
	if (process.env.JEST_DEBUG === '1') {
		// eslint-disable-next-line no-console
		console.log('[jest.setup] DATABASE_URL loaded (redacted):', redacted);
	}
}
