require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./src/config/db');

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => { 

     await connectDB()
  
  app.listen(PORT, () => {
            console.log(`PayDesk API listening on port http://localhost:${PORT}`);

})};

startServer()