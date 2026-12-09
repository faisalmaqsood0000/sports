import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  analyzeUploadedKeywords,
  deleteBlogById,
  deleteQueuedTopic,
  generateAndPublishArticle,
  getBlogBySlug,
  getBlogDashboard,
  runAutoPublishBatch,
  syncSchedulerTimer,
  updateAutoBlogScheduler,
} from './server/blogEngine';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const isProduction = process.env.NODE_ENV === 'production';
  const PORT = Number(process.env.PORT || 3000);

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  // Public health endpoint (registered before static & SPA fallback)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'british-sports-iptv',
      environment: isProduction ? 'production' : 'development',
      uptimeSeconds: Math.floor(process.uptime()),
    });
  });

  // =========================================================================
  // British Sports Auto-Blogging & Keyword Upload Studio API
  // =========================================================================
  app.get('/api/blogs', (_req: Request, res: Response) => {
    res.status(200).json(getBlogDashboard());
  });

  app.get('/api/blogs/:slug', (req: Request, res: Response) => {
    const post = getBlogBySlug(req.params.slug);
    if (!post) {
      res.status(404).json({ error: 'Blog article not found' });
      return;
    }
    res.status(200).json({ post });
  });

  app.delete('/api/blogs/:id', (req: Request, res: Response) => {
    const deleted = deleteBlogById(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Blog article not found' });
      return;
    }
    res.status(200).json({ deleted: true, dashboard: getBlogDashboard() });
  });

  app.post('/api/blogs/upload-keywords', async (req: Request, res: Response) => {
    try {
      const filename = typeof req.body?.filename === 'string' ? req.body.filename : 'keywords.txt';
      const content = typeof req.body?.content === 'string' ? req.body.content : '';
      const maxTopics = Number(req.body?.maxTopics) || 8;
      const autoPublishCount = Math.min(Math.max(0, Number(req.body?.autoPublishCount) || 0), 3);

      if (!content.trim()) {
        res.status(400).json({ error: 'Please upload a keyword file or paste at least one keyword.' });
        return;
      }

      const result = await analyzeUploadedKeywords(filename, content, maxTopics);
      let autoPublished: ReturnType<typeof getBlogDashboard>['posts'] = [];
      let autoPublishErrors: string[] = [];

      if (autoPublishCount > 0) {
        const batchRes = await runAutoPublishBatch(autoPublishCount, true);
        autoPublished = batchRes.published;
        autoPublishErrors = batchRes.errors;
      }

      res.status(200).json({
        ...result,
        autoPublished,
        autoPublishErrors,
        dashboard: getBlogDashboard(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to analyze uploaded keywords';
      console.error('Upload keywords error:', err);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/blogs/publish-topic', async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const post = await generateAndPublishArticle({
        topicId: typeof body.topicId === 'string' ? body.topicId : undefined,
        title: typeof body.title === 'string' ? body.title : undefined,
        targetKeyword: typeof body.targetKeyword === 'string' ? body.targetKeyword : undefined,
        secondaryKeywords: Array.isArray(body.secondaryKeywords) ? body.secondaryKeywords : undefined,
        category: typeof body.category === 'string' ? body.category : undefined,
        angle: typeof body.angle === 'string' ? body.angle : undefined,
        imageSearchQuery: typeof body.imageSearchQuery === 'string' ? body.imageSearchQuery : undefined,
        sourceType: body.sourceType === 'keyword-file' ? 'keyword-file' : body.sourceType === 'auto-pilot' ? 'auto-pilot' : undefined,
      });

      res.status(200).json({
        post,
        dashboard: getBlogDashboard(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate and publish blog post';
      console.error('Publish topic error:', err);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/blogs/auto-publish', async (req: Request, res: Response) => {
    try {
      const count = Math.min(Math.max(1, Number(req.body?.count) || 1), 3);
      const useKeywordQueue = req.body?.useKeywordQueue !== false;
      const result = await runAutoPublishBatch(count, useKeywordQueue);

      if (result.published.length === 0 && result.errors.length > 0) {
        res.status(500).json({
          error: result.errors[0],
          ...result,
          dashboard: getBlogDashboard(),
        });
        return;
      }

      res.status(200).json({
        ...result,
        dashboard: getBlogDashboard(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Auto-publish batch failed';
      console.error('Auto-publish error:', err);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/blogs/scheduler', (req: Request, res: Response) => {
    const enabled = Boolean(req.body?.enabled);
    const intervalMinutes = Number(req.body?.intervalMinutes) || 60;
    const scheduler = updateAutoBlogScheduler(enabled, intervalMinutes);
    res.status(200).json({
      scheduler,
      dashboard: getBlogDashboard(),
    });
  });

  app.delete('/api/blogs/queue/:topicId', (req: Request, res: Response) => {
    const deleted = deleteQueuedTopic(req.params.topicId);
    res.status(200).json({
      deleted,
      dashboard: getBlogDashboard(),
    });
  });

  // Unknown API routes must return JSON 404 rather than frontend HTML
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  if (!isProduction) {
    // Dynamic Vite import in development only so production never loads Vite
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const cwdDist = path.resolve(process.cwd(), 'dist');
    const localDist = path.resolve(__dirname, 'dist');
    const distDir = fs.existsSync(path.join(cwdDist, 'index.html')) ? cwdDist : localDist;
    const indexHtmlPath = path.join(distDir, 'index.html');

    // Serve compiled assets and public static files from dist/
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '30d',
        immutable: true,
      })
    );

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1d',
      })
    );

    // SPA fallback for frontend routes; never return HTML for missing static assets
    app.get('*', (req: Request, res: Response) => {
      const reqPath = req.path || '/';
      if (/\.(js|mjs|css|map|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|json|xml|txt)$/i.test(reqPath)) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      if (!fs.existsSync(indexHtmlPath)) {
        res.status(500).type('text/plain').send('Compiled frontend (dist/index.html) not found. Run npm run build.');
        return;
      }
      res.sendFile(indexHtmlPath);
    });
  }

  const httpServer = http.createServer(app);
  httpServer.listen(PORT, '0.0.0.0', () => {
    syncSchedulerTimer();
    console.log(
      `British Sports IPTV server listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`
    );
  });
}

startServer().catch((error) => {
  console.error('Server initialization failed:', error);
  process.exit(1);
});
