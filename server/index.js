const http = require('http');
const { Server } = require('socket.io');
const { createAtmApp } = require('./app');

const { app, setIo } = createAtmApp();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

setIo(io);

io.on('connection', (socket) => {
  console.log('User connected: ', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected: ', socket.id);
  });
});

if (require.main === module) {
  server.listen(5000, () => {
    console.log('Server running on http://localhost:5000');
  });
}

module.exports = {
  app,
  server,
  io
};
