import speechRouter from './routes/speech.js';
import authRouter, { requireAuth } from './routes/auth.js';
import express from 'express';
import cors    from 'cors';
import fs      from 'fs';
import { fileURLToPath } from 'url';

import lessonsRouter     from './routes/lessons.js';
import grammarRouter     from './routes/grammar.js';
import readingRouter     from './routes/reading.js';
import listeningRouter   from './routes/listening.js';
import learningRouter   from './routes/learning.js';
import activityLogRouter from './routes/activityLog.js';
import userDataRouter    from './routes/userData.js';
import ttsRouter         from './routes/tts.js';
import { Lesson }      from './models/ContentModels.js';
import { logger }        from './utils/logger.js';
import { connectDB }     from './db/mongo.js';

const app  = express();
const PORT = 3001;


app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
});

app.use('/auth', authRouter);
app.use(requireAuth);

app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use('/lessons',     lessonsRouter);
app.use('/grammar',     grammarRouter);
app.use('/reading',     readingRouter);
app.use('/listening',   listeningRouter);
app.use('/learning',    learningRouter);
app.use('/activityLog', activityLogRouter);
app.use('/speech', speechRouter);
app.use('/tts',         ttsRouter);
app.use('/',            userDataRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error(`Unhandled error during ${req.method} ${req.originalUrl}:`, err);
  res.status(500).json({ error: 'Internal Server Error' });
});

// Start server if this is the main entry point
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1]);
const isNodemon = process.argv[1]?.endsWith('server.js');

if (isMain || isNodemon) {
  connectDB()
    .then(() => {
      app.listen(PORT, async () => {
        try {
          const lessonsCount = await Lesson.countDocuments();
          console.log(`🚀 Server running at http://localhost:${PORT}`);
          console.log(`   Lessons: ${lessonsCount}  |  Mode: MongoDB`);
        } catch (err) {
          logger.error('Failed to initialize content DB:', err);
        }
      });
    })
    .catch((err) => {
      logger.error('Failed to connect to MongoDB:', err);
      process.exit(1);
    });
}

export default app;
