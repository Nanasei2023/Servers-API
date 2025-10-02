const http = require('http');

http.createServer((req, res) => {
  if (req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<h1>Hello, I am a student!</h1>');
  } else if (req.url.endsWith('.html')) {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - Page Not Found</h1>');
  } else {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad Request');
  }
}).listen(3000);

console.log('Server running on http://localhost:3000');