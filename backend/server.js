require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`\n🚀 EduMentor AI API Server`);
    console.log(`   Environment : ${process.env.NODE_ENV}`);
    console.log(`   Port        : ${PORT}`);
    console.log(`   URL         : http://localhost:${PORT}/api`);
    console.log(`   Health      : http://localhost:${PORT}/api/health\n`);
  });
};

startServer();
