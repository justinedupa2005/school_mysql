require('dotenv').config();
const express = require('express');
const router = express.Router();
const mysql = require('mysql');

const tablename = 'subjectoffered';

function connect() {
    return mysql.createPool({
        host: process.env.HOSTNAME,
        user: process.env.USER,
        password: process.env.PASSWORD,
        database: process.env.DATABASE
    });
}

// GET all - join teacher and subject for display
router.get("/", (req, res) => {
    let conn = connect();
    let sql = `
        SELECT s.*, 
               CONCAT(t.lastname, ', ', t.firstname) AS teacher_name,
               sub.subjcode, sub.subjdesc
        FROM \`${tablename}\` s
        LEFT JOIN teachers t ON s.teacherid = t.teacherid
        LEFT JOIN subjects sub ON s.subjid = sub.subjid
    `;
    conn.query(sql, (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.get("/search/:edpcode", (req, res) => {
    let conn = connect();
    let sql = `
        SELECT s.*, 
               CONCAT(t.lastname, ', ', t.firstname) AS teacher_name,
               sub.subjcode, sub.subjdesc
        FROM \`${tablename}\` s
        LEFT JOIN teachers t ON s.teacherid = t.teacherid
        LEFT JOIN subjects sub ON s.subjid = sub.subjid
        WHERE s.edpcode = ?
    `;
    conn.query(sql, [req.params.edpcode], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.get("/:suboffid", (req, res) => {
    let conn = connect();
    conn.query(`SELECT * FROM \`${tablename}\` WHERE suboffid = ?`,
        [req.params.subjoffid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.post("/", (req, res) => {
    let { edpcode, start_time, end_time, room, teacherid, subjid } = req.body;
    let conn = connect();
    conn.query(
        `INSERT INTO \`${tablename}\`(edpcode, start_time, end_time, room, teacherid, subjid) VALUES(?, ?, ?, ?, ?, ?)`,
        [edpcode, start_time, end_time, room, teacherid, subjid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.put("/:suboffid", (req, res) => {
    let { edpcode, start_time, end_time, room, teacherid, subjid } = req.body;
    let conn = connect();
    conn.query(
        `UPDATE subjectoffered SET edpcode=?, start_time=?, end_time=?, room=?, teacherid=?, subjid=? WHERE suboffid=?`,
        [edpcode, start_time, end_time, room, teacherid, subjid, req.params.suboffid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.delete("/:suboffid", (req, res) => {
    let conn = connect();
    conn.query(`DELETE FROM \`${tablename}\` WHERE suboffid = ?`,
        [req.params.suboffid], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

module.exports = router;