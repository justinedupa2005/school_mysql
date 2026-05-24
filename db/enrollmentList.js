require('dotenv').config();
const express = require('express');
const router = express.Router();
const mysql = require('mysql');

function connect() {
    return mysql.createPool({
        host: process.env.HOSTNAME,
        user: process.env.USER,
        password: process.env.PASSWORD,
        database: process.env.DATABASE
    });
}

router.get("/", (req, res) => {
    let conn = connect();
    conn.query(
        `SELECT * FROM enrolled_students_display ORDER BY enroll_id DESC`,
        (err, rows) => {
            if (err) return res.status(500).json(err);
            return res.json(rows);
        }
    );
});

module.exports = router;