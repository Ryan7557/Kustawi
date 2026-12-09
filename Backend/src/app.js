const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { createChatRouter } = require('./routes/chatRoutes');

function createApp({ config, chatService, logger = console }) {
  const app = express();
  app.set('trust proxy', config.trustProxyHops);

  const allowedOrigins = (
    process.env.CORS_ORIGIN ||
    'http://localhost:8081,http://127.0.0.1:8081'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
  app.use(helmet());
  app.use(express.json({ limit: '32kb' }));

  const chatRoutes = createChatRouter({ config, chatService, logger });
  app.use('/api', chatRoutes);
  app.use('/', chatRoutes);

  app.get('/', (_req, res) => {
    res.send('KIT Chatbot API is running');
  });

  app.use((error, _req, res, _next) => {
    if (error?.type === 'entity.too.large') {
      return res.status(413).json({
        error: { code: 'REQUEST_TOO_LARGE', message: 'The request is too large.' },
      });
    }
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
      return res.status(400).json({
        error: { code: 'INVALID_JSON', message: 'The request body must be valid JSON.' },
      });
    }
    logger.error('KIT API request failed', { code: 'INTERNAL_ERROR' });
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'The request could not be completed.' },
    });
  });

  return app;
}

module.exports = { createApp };
