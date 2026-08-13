require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const run = async () => {
    await connectDB();
    await mongoose.connection.collection('milkentries').drop();
    console.log('milkentries collection dropped.');
    await mongoose.disconnect();
};

run().catch((err) => {
    console.error('Error (this is fine if the collection didn\'t exist):', err.message);
    process.exit(0);
});