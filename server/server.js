// IGG Bridge Server
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bridgeRoutes = require('./api/bridge');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/bridge', bridgeRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'IGG Bridge Server',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 IGG Bridge Server running on port ${PORT}`);
  console.log(`📡 Bridge API available at http://localhost:${PORT}/api/bridge`);
});

module.exports = app;
