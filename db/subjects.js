require('dotenv').config();
const express = require('express');
const router = express.Router();
const mysql = require('mysql');

const hostname = process.env.HOSTNAME;
const username = process.env.USER;
const password = process.env.PASSWORD;
const database = process.env.DATABASE;

const tablename = 'subjects';

function connect() {
    return mysql.createPool({
        host: hostname,
        user: username,
        password: password,
        database: database
    });
}

router.get("/", (req, res) => {
    let conn = connect();
    conn.query(`SELECT * FROM \`${tablename}\``, (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.get("/:subjid", (req, res) => {
    let conn = connect();
    conn.query(`SELECT * FROM \`${tablename}\` WHERE subjid = ?`,
        [req.params.subjid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.post("/", (req, res) => {
    let { subjcode, subjdesc, units } = req.body;
    let conn = connect();
    conn.query(
        `INSERT INTO \`${tablename}\`(subjcode, subjdesc, units) VALUES(?, ?, ?)`,
        [subjcode, subjdesc, units], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.put("/:subjid", (req, res) => {
    let { subjcode, subjdesc, units } = req.body;
    let conn = connect();
    conn.query(
        `UPDATE \`${tablename}\` SET subjcode=?, subjdesc=?, units=? WHERE subjid=?`,
        [subjcode, subjdesc, units, req.params.subjid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.delete("/:subjid", (req, res) => {
    let conn = connect();
    conn.query(`DELETE FROM \`${tablename}\` WHERE subjid = ?`,
        [req.params.subjid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

module.exports = router;