const mongoose = require('mongoose')
require('dotenv').config()
const dbURL = process.env.dbURL
const database = mongoose.connect(dbURL, {
    serverSelectionTimeoutMS: 5000
})
    .then(() => {
        console.log('Database connected');
    })
    .catch((err) => {
        console.error('Database connection error:', err);
    });

module.exports = database;