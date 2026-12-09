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
import {
  checkLoginRateLimit,
  claimInitialAdminPasscode,
  clearFailedLogins,
  extractBearerToken,
  getAdminAuthStatus,
  issueAdminToken,
  recordFailedLogin,
  requireAdminAuth,
  revokeAdminToken,
  verifyAdminPasscode,
  verifyAdminToken,
} from './server/adminAuth';
import {
  generateRobotsTxt,
  generateRssXml,
  generateSitemapXml,
  injectSeoIntoHtml,
  normalizeOrigin,
  resolveSeoMetadata,
} from './src/seo/seoEngine';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveRequestOrigin(req: Request): string {
  const configured = (process.env.APP_URL || '').trim();
  if (/^https?:\/\/[^/\s]+$/i.test(configured.replace(/\/+$/, ''))) {
    return normalizeOrigin(configured);
  }
  const host = req.get('host');
  if (host) {
    const protoHeader = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
    const proto = protoHeader === 'http' || protoHeader === 'https' ? protoHeader : 'https';
    return normalizeOrigin(`${proto}://${host}`);
  }
  return normalizeOrigin(undefined);
}

async function startServer() {
  const app = express();
  const isProduction = process.env.NODE_ENV === 'production';
  const PORT = Number(process.env.PORT || 3000);

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  // Prevent search engines from indexing API responses
  app.use('/api', (_req: Request, res: Response, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
  });

  // Dynamic Technical SEO Endpoints (robots.txt, sitemap.xml, rss.xml)
  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    res
      .status(200)
      .setHeader('Cache-Control', 'public, max-age=3600')
      .type('text/plain; charset=utf-8')
      .send(generateRobotsTxt(origin));
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const { posts } = getBlogDashboard();
    res
      .status(200)
      .setHeader('Cache-Control', 'public, max-age=600')
      .type('application/xml; charset=utf-8')
      .send(generateSitemapXml(origin, posts));
  });

  app.get('/rss.xml', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const { posts } = getBlogDashboard();
    res
      .status(200)
      .setHeader('Cache-Control', 'public, max-age=600')
      .type('application/rss+xml; charset=utf-8')
      .send(generateRssXml(origin, posts));
  });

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
  // Admin Authentication Endpoints (Server-Verified Bearer Sessions)
  // =========================================================================
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const status = getAdminAuthStatus();
    const token = extractBearerToken(req);
    const authenticated = verifyAdminToken(token) !== null;
    res.status(200).json({
      configured: status.configured,
      source: status.source,
      authenticated,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const result = claimInitialAdminPasscode(passcode);
    if (!result.ok || !result.token) {
      res.status(400).json({ error: result.error || 'Unable to set up admin password.' });
      return;
    }
    res.status(200).json({
      authenticated: true,
      token: result.token,
      dashboard: getBlogDashboard(),
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    const rate = checkLoginRateLimit(clientIp);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many failed login attempts. Please try again in ${rate.retryAfterSec || 60} seconds.`,
      });
      return;
    }

    const status = getAdminAuthStatus();
    if (!status.configured) {
      res.status(400).json({
        error: 'Admin password has not been set yet. Complete the first-time setup form.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!verifyAdminPasscode(passcode)) {
      recordFailedLogin(clientIp);
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    clearFailedLogins(clientIp);
    const token = issueAdminToken();
    res.status(200).json({
      authenticated: true,
      token,
      dashboard: getBlogDashboard(),
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    revokeAdminToken(token);
    res.status(200).json({ authenticated: false });
  });

  app.get('/api/admin/dashboard', requireAdminAuth, (_req: Request, res: Response) => {
    res.status(200).json(getBlogDashboard());
  });

  // =========================================================================
  // Public Read-Only Blog Endpoints
  // =========================================================================
  app.get('/api/blogs', (_req: Request, res: Response) => {
    const dashboard = getBlogDashboard();
    res.status(200).json({ posts: dashboard.posts });
  });

  app.get('/api/blogs/:slug', (req: Request, res: Response) => {
    const post = getBlogBySlug(req.params.slug);
    if (!post) {
      res.status(404).json({ error: 'Blog article not found' });
      return;
    }
    res.status(200).json({ post });
  });

  // =========================================================================
  // Admin-Locked Auto-Blogging & Keyword Upload API Endpoints
  // =========================================================================
  app.delete('/api/blogs/:id', requireAdminAuth, (req: Request, res: Response) => {
    const deleted = deleteBlogById(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Blog article not found' });
      return;
    }
    res.status(200).json({ deleted: true, dashboard: getBlogDashboard() });
  });

  app.post('/api/blogs/upload-keywords', requireAdminAuth, async (req: Request, res: Response) => {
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

  app.post('/api/blogs/publish-topic', requireAdminAuth, async (req: Request, res: Response) => {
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

  app.post('/api/blogs/auto-publish', requireAdminAuth, async (req: Request, res: Response) => {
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

  app.post('/api/blogs/scheduler', requireAdminAuth, (req: Request, res: Response) => {
    const enabled = Boolean(req.body?.enabled);
    const intervalMinutes = Number(req.body?.intervalMinutes) || 60;
    const scheduler = updateAutoBlogScheduler(enabled, intervalMinutes);
    res.status(200).json({
      scheduler,
      dashboard: getBlogDashboard(),
    });
  });

  app.delete('/api/blogs/queue/:topicId', requireAdminAuth, (req: Request, res: Response) => {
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
    const entryDir = process.argv[1] ? path.dirname(path.resolve(process.argv[1])) : null;
    const candidateDistDirs = Array.from(
      new Set([
        path.resolve(__dirname, 'dist'),
        ...(entryDir ? [path.resolve(entryDir, 'dist')] : []),
        path.resolve(process.cwd(), 'dist'),
        path.resolve(__dirname, 'frontend-dist'),
        ...(entryDir ? [path.resolve(entryDir, 'frontend-dist')] : []),
        path.resolve(process.cwd(), 'frontend-dist'),
      ])
    );
    const distDir =
      candidateDistDirs.find((dir) => fs.existsSync(path.join(dir, 'index.html'))) ||
      candidateDistDirs[0];
    const indexHtmlPath = path.join(distDir, 'index.html');

    if (fs.existsSync(indexHtmlPath)) {
      console.log(`Serving compiled frontend from ${distDir}`);
    } else {
      console.error(
        `Compiled frontend (dist/index.html) not found. Checked: ${candidateDistDirs.join(', ')}. Run "npm run build".`
      );
    }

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

    // Cache index.html template in memory (refreshes automatically if mtime changes)
    let cachedIndexTemplate: { mtimeMs: number; html: string } | null = null;
    const readIndexTemplate = (): string | null => {
      if (!fs.existsSync(indexHtmlPath)) return null;
      const stat = fs.statSync(indexHtmlPath);
      if (!cachedIndexTemplate || cachedIndexTemplate.mtimeMs !== stat.mtimeMs) {
        cachedIndexTemplate = {
          mtimeMs: stat.mtimeMs,
          html: fs.readFileSync(indexHtmlPath, 'utf-8'),
        };
      }
      return cachedIndexTemplate.html;
    };

    // SPA fallback with dynamic server-side SEO & JSON-LD injection per route/blog post
    app.get('*', (req: Request, res: Response) => {
      const reqPath = req.path || '/';
      if (/\.(js|mjs|css|map|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|json|xml|txt|webmanifest)$/i.test(reqPath)) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      const templateHtml = readIndexTemplate();
      if (!templateHtml) {
        res.status(500).type('text/plain').send('Compiled frontend (dist/index.html) not found. Run npm run build.');
        return;
      }
      const origin = resolveRequestOrigin(req);
      const { posts } = getBlogDashboard();
      const seo = resolveSeoMetadata({
        origin,
        pathname: reqPath,
        posts,
      });
      if (seo.pageKey === 'admin') {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      }
      const hydratedHtml = injectSeoIntoHtml(templateHtml, seo);
      res.status(200).type('text/html; charset=utf-8').send(hydratedHtml);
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
