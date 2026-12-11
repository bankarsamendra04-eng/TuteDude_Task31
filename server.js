const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

const PAGES_DIR = path.join(__dirname, 'pages');
const PUBLIC_DIR = path.join(__dirname, 'public');

const PAGE_ROUTES = {
  '/': 'home.html',
  '/home': 'home.html',
  '/about': 'about.html',
  '/contact': 'contact.html'
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function sendTextResponse(res, statusCode, message) {
  if (res.headersSent) {
    return;
  }
  res.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(message);
}

async function sendHtmlPage(res, fileName, statusCode) {
  const filePath = path.join(PAGES_DIR, fileName);

  try {
    const content = await fs.readFile(filePath, 'utf-8');
    if (res.headersSent) {
      return;
    }
    res.writeHead(statusCode, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(content);
  } catch (error) {
    console.error(`Failed to read HTML file "${fileName}":`, error.message);
    sendTextResponse(res, 500, '500 - Internal Server Error');
  }
}

async function serveStaticFile(res, requestPath) {
  const relativePath = requestPath.replace(/^\/public\//, '');
  const resolvedPath = path.resolve(PUBLIC_DIR, relativePath);

  // Prevent directory traversal outside the public folder
  if (!resolvedPath.startsWith(PUBLIC_DIR + path.sep)) {
    await sendHtmlPage(res, '404.html', 404);
    return 404;
  }

  const ext = path.extname(resolvedPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  try {
    const data = await fs.readFile(resolvedPath);
    if (res.headersSent) {
      return 500;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
    return 200;
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') {
      await sendHtmlPage(res, '404.html', 404);
      return 404;
    }
    console.error(`Failed to read static file "${resolvedPath}":`, error.message);
    sendTextResponse(res, 500, '500 - Internal Server Error');
    return 500;
  }
}

function normalizePath(rawUrl) {
  const cleanUrl = (rawUrl || '/').split('?')[0];
  if (cleanUrl.length > 1 && cleanUrl.endsWith('/')) {
    return cleanUrl.slice(0, -1);
  }
  return cleanUrl;
}

async function handleRequest(req, res) {
  const method = req.method || 'GET';
  const requestPath = normalizePath(req.url);

  try {
    if (method !== 'GET' && method !== 'HEAD') {
      sendTextResponse(res, 405, '405 - Method Not Allowed');
      console.log(`[405] ${method} ${requestPath}`);
      return;
    }

    if (requestPath.startsWith('/public/')) {
      const status = await serveStaticFile(res, requestPath);
      console.log(`[${status}] ${method} ${requestPath}`);
      return;
    }

    const pageFile = PAGE_ROUTES[requestPath];
    if (pageFile) {
      await sendHtmlPage(res, pageFile, 200);
      console.log(`[200] ${method} ${requestPath}`);
      return;
    }

    await sendHtmlPage(res, '404.html', 404);
    console.log(`[404] ${method} ${requestPath}`);
  } catch (error) {
    console.error(`Unexpected error handling ${method} ${requestPath}:`, error);
    sendTextResponse(res, 500, '500 - Internal Server Error');
  }
}

const server = http.createServer((req, res) => {
  handleRequest(req, res);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please stop the other process and try again.`);
  } else {
    console.error('Server error:', error.message);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`Server is running at http://${HOST}:${PORT}`);
  console.log('Available routes: /home, /about, /contact');
});
