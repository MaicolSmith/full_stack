const fs = require('fs');
const http = require('http');
const path = require('path');
const eventos = require('events');

const emitter = new eventos();


emitter.on('fileRead', (filename) =>{
    console.log(`File "${filename}" has been succesfully.`) 
});


emitter.on('fileUpdate', (filename) =>{
    console.log(`File "${filename}" has been update.`) 
});

emitter.on('fileDelete', (filename) =>{
    console.log(`File "${filename}" has been delete.`)
});

// Función asincrónica para registrar logs
async function logRequest(method, url) {
    const date = new Date().toISOString();
    const logEntry = `${date} - ${method} - ${url}\n`;
    const logPath = path.join(__dirname, 'log.txt');
    try {
        await fs.promises.appendFile(logPath, logEntry);
    } catch (err) {
        console.error('Error writing to log file:', err);
    }
}

const filePath = path.join(__dirname, 'archivo.txt');


const server = http.createServer(async (req, res) => {

    await logRequest(req.method, req.url);

        // Rutas para /user
        if (req.url === '/user' && req.method === 'GET') {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'GET /user recibido' }));
        } else if (req.url === '/user' && req.method === 'POST') {
            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'POST /user recibido' }));
        } else if (req.url === '/user' && req.method === 'PUT') {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'PUT /user recibido' }));
        } else if (req.url === '/user' && req.method === 'DELETE') {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'DELETE /user recibido' }));
        }
        // Rutas originales
        else if(req.url === '/') {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('Welcome to file server manager.');
        }else if (req.url === '/read') {

        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error reading file');
                return;
            };

            emitter.emit('fileRead', filePath);

            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(data);

        });

    }else if (req.url === '/update'){

        fs.appendFile(filePath, '\nContenido adicional', (err) => {
            if (err){
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error to updating file');
                return;
          }

            emitter.emit('fileUpdate', filePath);

            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end("File has been update");
        });

    }else if(req.url === '/delete'){

        fs.unlink(filePath, (err) => {
        if (err){
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Error al eliminar el archivo');
            return;
        }

            emitter.emit('fileDelete', filePath);

            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end("El archivo fue eliminado");

        });
    } else if (req.url === '/leer-log') {

        const logPath = path.join(__dirname, 'log.txt');
        try {
            const data = await fs.promises.readFile(logPath, 'utf8');
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(data);
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Error reading log file');
        }

    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Ruta no encontrada');

    }

});

// Iniciar el servidor en el puerto 3000
server.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');

});
