const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let clients = [];

// Endpoint SSE para que los clientes web (navegador) escuchen eventos
app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders(); 

    // Enviar conexión exitosa
    res.write(`data: ${JSON.stringify({ message: "Conectado al servidor" })}\n\n`);

    const clientId = Date.now();
    const newClient = {
        id: clientId,
        res
    };
    clients.push(newClient);

    req.on('close', () => {
        console.log(`Conexión cerrada: ${clientId}`);
        clients = clients.filter(client => client.id !== clientId);
    });
});

// Endpoint principal para recibir la señal del Android
app.post('/api/signal', (req, res) => {
    console.log("¡Señal recibida desde la aplicación!");
    
    // Transmitir a todos los navegadores conectados
    clients.forEach(client => {
        client.res.write(`data: ${JSON.stringify({ event: 'SIGNAL_RECEIVED', time: new Date().toISOString() })}\n\n`);
    });

    res.status(200).json({ success: true, message: 'Señal transmitida exitosamente' });
});

app.listen(PORT, () => {
    console.log(`Servidor de señal corriendo en http://localhost:${PORT}`);
});
