
const db = require("../config/db");

const User = {
    findByEmail(email, callback) {
        const sql = `
            SELECT *
            FROM users
            WHERE email = $1
        `;

        db.query(sql, [email], (err, result) => {
            if (err) {
                console.error("FIND USER ERROR:", err.message);
                return callback(err, null);
            }

            callback(null, result.rows);
        });
    },

    create(user, callback) {
        const sql = `
            INSERT INTO users (name, email, password)
            VALUES ($1, $2, $3)
            RETURNING *
        `;

        db.query(sql, [user.name, user.email, user.password], (err, result) => {
            if (err) {
                console.error("CREATE USER ERROR:", err.message);
                return callback(err, null);
            }

            callback(null, result.rows);
        });
    }
};

module.exports = User;
