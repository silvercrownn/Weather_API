const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data, null, 2));
}

function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      sendJson(res, 500, { error: 'Failed to load file.' });
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  // Handle both the root URL and the specific filename
  if (req.method === 'GET' && (req.url === '/' || req.url === '/location.html')) {
    serveFile(res, path.join(PUBLIC_DIR, 'location.html'), 'text/html; charset=utf-8');
    return;
  }

  if (req.method === 'GET' && req.url === '/api/health') {
    sendJson(res, 200, { status: 'ok' });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/location') {
    let body = '';

    req.on('data', chunk => {
      body += chunk;
    });

    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        const { latitude, longitude } = data;

        if (typeof latitude !== 'number' || typeof longitude !== 'number') {
          sendJson(res, 400, {
            error: 'latitude and longitude must both be numbers.',
          });
          return;
        }

        sendJson(res, 200, {
          message: 'Location received successfully.',
          received: {
            latitude,
            longitude,
          },
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        sendJson(res, 400, { error: 'Invalid JSON body.' });
      }
    });

    return;
  }

  sendJson(res, 404, { error: 'Route not found.' });
});

server.listen(PORT, () => {
  console.log(`Location API server running at http://localhost:${PORT}`);
});
