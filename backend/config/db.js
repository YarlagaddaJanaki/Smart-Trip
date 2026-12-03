const { Pool } = require("pg");
const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});
console.log("DB config folder:", __dirname);
console.log("Expected env path:", path.resolve(__dirname, "../.env"));
console.log("DATABASE_URL loaded:", Boolean(process.env.DATABASE_URL));

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

pool.connect()
    .then((client) => {
        console.log("✅ PostgreSQL Connected Successfully");
        client.release();
    })
    .catch((err) => {
        console.error("❌ PostgreSQL Connection Failed:", err);
    });

module.exports = pool;