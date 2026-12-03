// Настройка Express-приложения (без запуска сервера)
import express from 'express';
import routes from './routes/index.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(requestLogger);

app.use('/api', routes);

// Эти два обработчика всегда в самом конце
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
