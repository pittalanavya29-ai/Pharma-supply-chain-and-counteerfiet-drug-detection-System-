const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: 'http://localhost:3000', methods: ['GET', 'POST'] } });

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json({ limit: '10mb' }));

// Make io accessible in routes
app.set('io', io);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/drugs', require('./routes/drugs'));
app.use('/api/batches', require('./routes/batches'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/', (req, res) => res.json({ message: 'Pharma Supply Chain API Running' }));

// WebSocket connections
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join_room', (role) => {
    socket.join(role);
    console.log(`Socket ${socket.id} joined room: ${role}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Background job: check for expiring batches every hour
const Batch = require('./models/Batch');
const Alert = require('./models/Alert');

setInterval(async () => {
  try {
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const expiringBatches = await Batch.find({
      expiryDate: { $lte: thirtyDaysFromNow, $gte: new Date() },
      isFlagged: false,
      status: { $ne: 'sold' }
    });

    for (const batch of expiringBatches) {
      const existingAlert = await Alert.findOne({ batchId: batch.batchId, type: 'expiry_warning', isResolved: false });
      if (!existingAlert) {
        const alert = await Alert.create({
          alertId: 'ALT-EXP-' + Date.now(),
          type: 'expiry_warning', severity: 'medium',
          batch: batch._id, batchId: batch.batchId, drugName: batch.drugName,
          message: `Batch ${batch.batchId} (${batch.drugName}) expires on ${new Date(batch.expiryDate).toLocaleDateString()}`,
          details: { expiryDate: batch.expiryDate }
        });
        io.emit('expiry_warning', alert);
      }
    }
  } catch (err) {
    console.error('Background job error:', err.message);
  }
}, 60 * 60 * 1000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
