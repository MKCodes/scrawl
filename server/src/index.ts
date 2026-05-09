import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:5173' }
});

io.on('connection', (socket) => {
  console.log('client connected:', socket.id);

  socket.on('draw:event', (data) => {
    socket.broadcast.emit('draw:event', data); // send to everyone except sender
  });

  socket.on('canvas:clear', () => {
    socket.broadcast.emit('canvas:clear');
  });

  socket.on('disconnect', () => {
    console.log('client disconnected:', socket.id);
  });
});

httpServer.listen(3001, () => console.log('server running on :3001'));