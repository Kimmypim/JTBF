const http = require('http');
const fs = require('fs');
const path = require('path');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg':  'image/svg+xml',
  '.json': 'application/json',
  '.ico':  'image/x-icon'
};

const LEGACY_REDIRECTS = {
  '/admin.html': '/admin/admin.html',
  '/admin-login.html': '/admin/admin-login.html',
  '/admin-card.html': '/admin/admin-card.html',
  '/admin-edit.html': '/admin/admin-edit.html',
  '/admin-gallery.html': '/admin/admin-gallery.html',
  '/admin-gallery-edit.html': '/admin/admin-gallery-edit.html',
  '/admin-members.html': '/admin/admin-members.html',
  '/admin-minutes.html': '/admin/admin-minutes.html',
  '/admin-org-edit.html': '/admin/admin-org-edit.html',
  '/admin-relay-essay.html': '/admin/admin-relay-essay.html',
  '/admin-roster.html': '/admin/admin-roster.html',
  '/admin-upload-pdf.html': '/admin/admin-upload-pdf.html',
  '/member.html': '/member/member.html',
  '/member-card.html': '/member/member-card.html',
  '/member-org.html': '/member/member-org.html',
  '/member-relay-essay.html': '/member/member-relay-essay.html',
  '/member-roster.html': '/member/member-roster.html',
  '/message-compose.html': '/message/message-compose.html',
  '/message-confirm.html': '/message/message-confirm.html',
  '/message-complete.html': '/message/message-complete.html',
  '/post-compose.html': '/post/post-compose.html',
  '/post-compose-alert.html': '/post/post-compose-alert.html',
  '/post-detail.html': '/post/post-detail.html',
  '/about.html': '/info/about.html',
  '/booklets.html': '/info/booklets.html',
  '/economy.html': '/info/economy.html',
  '/relay-essays.html': '/info/relay-essays.html',
  '/help.html': '/info/help.html',
  '/links.html': '/info/links.html',
  '/privacy.html': '/info/privacy.html',
  '/rules.html': '/info/rules.html'
};

const server = http.createServer((req, res) => {
  let reqUrl = decodeURI(req.url.split('?')[0]);
  if (reqUrl === '/' || reqUrl === '') {
    reqUrl = '/index.html';
  }

  if (LEGACY_REDIRECTS[reqUrl]) {
    const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    res.writeHead(302, { Location: LEGACY_REDIRECTS[reqUrl] + query });
    res.end();
    return;
  }

  const filePath = path.join(__dirname, reqUrl);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found: ' + reqUrl);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
});

function startServer(port) {
  server.listen(port, '127.0.0.1', () => {
    console.log(`Server started successfully: http://localhost:${port}/`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} in use, trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error(err);
    }
  });
}

startServer(8080);
