require('dotenv').config();
const express = require('express');
const router = express.Router();
const mysql = require('mysql');

const tablename = 'teachers';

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
    conn.query(`SELECT * FROM \`${tablename}\``, (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.get("/search/:teachercode", (req, res) => {
    let conn = connect();
    conn.query(
        `SELECT * FROM \`${tablename}\` WHERE teachercode = ?`,
        [req.params.teachercode], (err, rows) => {
        if (err) return res.status(500).json(err);
        if (rows.length === 0) return res.status(404).json({ message: 'Not found' });
        return res.json(rows[0]);  
    });
});

router.get("/:teacherid", (req, res) => {
    let conn = connect();
    conn.query(`SELECT * FROM \`${tablename}\` WHERE teacherid = ?`,
        [req.params.teacherid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.post("/", (req, res) => {
    let { teachercode, rfid, lastname, firstname, deptid } = req.body;
    let conn = connect();
    conn.query(
        `INSERT INTO \`${tablename}\`(teachercode, rfid, lastname, firstname, deptid) VALUES(?, ?, ?, ?, ?)`,
        [teachercode, rfid, lastname, firstname, deptid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.put("/:teacherid", (req, res) => {
    let { teachercode, rfid, lastname, firstname, deptid } = req.body;
    let conn = connect();
    conn.query(
        `UPDATE \`${tablename}\` SET teachercode=?, rfid=?, lastname=?, firstname=?, deptid=? WHERE teacherid=?`,
        [teachercode, rfid, lastname, firstname, deptid, req.params.teacherid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.delete("/:teacherid", (req, res) => {
    let conn = connect();
    conn.query(`DELETE FROM \`${tablename}\` WHERE teacherid = ?`,
        [req.params.teacherid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

module.exports = router;