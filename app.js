const express = require('express');
const { collectDefaultMetrics, Counter, register } = require('prom-client');

const app = express();

collectDefaultMetrics();

const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

app.use((req, res, next) => {
  res.on('finish', () => {
    httpRequestsTotal.inc({
      method: req.method,
      route: req.route?.path ?? 'unknown',
      status_code: res.statusCode,
    });
  });
  next();
});

app.get('/', (req, res) => res.send('DevOps Final Project'));
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

if (require.main === module) {
  app.listen(3000, () => console.log('Server started on port 3000'));
}

module.exports = app;
