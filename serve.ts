import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const MIME_TYPES: Record<string, string> = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg'
};

const portArg = process.argv.find(arg => arg.startsWith('--port='));
const PORT = portArg ? parseInt(portArg.split('=')[1], 10) : 8080;
const ROOT = path.join(process.cwd(), 'game');

const server = http.createServer((req, res) => {
    if (!req.url) return;

    const urlPath = req.url.split('?')[0];
    let relativePath = urlPath === '/' || urlPath === '' ? 'index.html' : urlPath;
    if (relativePath.startsWith('/')) {
        relativePath = relativePath.slice(1);
    }
    let filePath = path.join(ROOT, relativePath);
    
    console.log(`req.url: ${req.url} -> urlPath: ${urlPath} -> relativePath: ${relativePath} -> filePath: ${filePath}`);

    // Safety check: refuse any path that escapes the game directory
    if (!filePath.startsWith(ROOT)) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, data) => {
        if (err) {
            console.log(`Error reading ${filePath}:`, err.code);
            if (err.code === 'ENOENT') {
                res.statusCode = 404;
                res.end('Not Found');
            } else {
                res.statusCode = 500;
                res.end('Internal Server Error');
            }
            return;
        }

        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
});

server.listen(PORT, '127.0.0.1', () => {
    console.log(`Server running at http://127.0.0.1:${PORT}/`);
});
