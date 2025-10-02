const http = require('http');
const fs = require('fs');

const port = 4000;
const filePath = 'items.json';

let items = loadItems(); // Load items from file

function loadItems() {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath));
    }
    return [];
  } catch (err) {
    console.log('Error loading items:', err.message);
    return [];
  }
}

function saveItems() {
  fs.writeFileSync(filePath, JSON.stringify(items, null, 2));
}

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.url === '/items' && req.method === 'GET') {
    res.statusCode = 200;
    res.end(JSON.stringify({ status: 'success', data: items }));
  } else if (req.url === '/items' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const newItem = JSON.parse(body);
        if (!newItem.name || !newItem.price || !newItem.size || !newItem.id) {
          res.statusCode = 400;
          res.end(JSON.stringify({ status: 'error', message: 'Missing required fields' }));
          return;
        }
        items.push(newItem);
        saveItems();
        res.statusCode = 201;
        res.end(JSON.stringify({ status: 'success', data: newItem }));
      } catch (err) {
        res.statusCode = 400;
        res.end(JSON.stringify({ status: 'error', message: 'Invalid data' }));
      }
    });
  } else if (req.url.match(/\/items\/([0-9]+)/) && req.method === 'GET') {
    const id = req.url.split('/')[2];
    const item = items.find(i => i.id === parseInt(id));
    if (item) {
      res.statusCode = 200;
      res.end(JSON.stringify({ status: 'success', data: item }));
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ status: 'error', message: 'Item not found' }));
    }
  } else if (req.url.match(/\/items\/([0-9]+)/) && req.method === 'PUT') {
    const id = req.url.split('/')[2];
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const updatedItem = JSON.parse(body);
        const index = items.findIndex(i => i.id === parseInt(id));
        if (index !== -1) {
          items[index] = { ...items[index], ...updatedItem };
          saveItems();
          res.statusCode = 200;
          res.end(JSON.stringify({ status: 'success', data: items[index] }));
        } else {
          res.statusCode = 404;
          res.end(JSON.stringify({ status: 'error', message: 'Item not found' }));
        }
      } catch (err) {
        res.statusCode = 400;
        res.end(JSON.stringify({ status: 'error', message: 'Invalid data' }));
      }
    });
  } else if (req.url.match(/\/items\/([0-9]+)/) && req.method === 'DELETE') {
    const id = req.url.split('/')[2];
    const index = items.findIndex(i => i.id === parseInt(id));
    if (index !== -1) {
      items.splice(index, 1);
      saveItems();
      res.statusCode = 200;
      res.end(JSON.stringify({ status: 'success', message: 'Item deleted' }));
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ status: 'error', message: 'Item not found' }));
    }
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ status: 'error', message: 'Not Found' }));
  }
});

server.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});

server.on('error', (err) => {
  console.log('Error:', err.message);
});