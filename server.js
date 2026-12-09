process.env.NODE_ENV = 'production';

import('./server.bundle.mjs').catch((error) => {
  console.error('Application startup failed:', error);
  process.exitCode = 1;
});
