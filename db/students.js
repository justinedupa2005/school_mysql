require('dotenv').config();
const express = require('express');
const router = express.Router();
const mysql = require('mysql');

const hostname = process.env.HOSTNAME;
const username = process.env.USER;
const password = process.env.PASSWORD;
const database = process.env.DATABASE;

const tablename = 'students';
let fields = [`idno`, `lastname`, `firstname`, `course_id`, `level`];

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
    let sql = "SELECT * FROM `" + tablename + "`";
    conn.query(sql, (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.get("/search/:idno", (req, res) => {
    let conn = connect();
    let sql = "SELECT * FROM `" + tablename + "` WHERE `idno` = ?";
    conn.query(sql, [req.params.idno], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});


router.get("/:id", (req, res) => {
    let conn = connect();
    let sql = "SELECT * FROM `" + tablename + "` WHERE `id` = ?";
    conn.query(sql, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.post("/", (req, res) => {
    let { idno, lastname, firstname, course_id, level } = req.body;
    let conn = connect();
    let sql = "INSERT INTO `" + tablename + "`(idno, lastname, firstname, course_id, level) VALUES(?,?,?,?,?)";
    conn.query(sql, [idno, lastname, firstname, course_id, level], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.put("/:id", (req, res) => {
    let { idno, lastname, firstname, course_id, level } = req.body;
    let conn = connect();
    let sql = "UPDATE `" + tablename + "` SET idno=?, lastname=?, firstname=?, course_id=?, level=? WHERE id=?";
    conn.query(sql, [idno, lastname, firstname, course_id, level, req.params.id], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

router.delete("/:id", (req, res) => {
    let conn = connect();
    let sql = "DELETE FROM `" + tablename + "` WHERE `id` = ?";
    conn.query(sql, [req.params.id], (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

module.exports = router;