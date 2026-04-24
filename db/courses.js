require('dotenv').config();
const express = require('express');
const router = express.Router();

const hostname = process.env.HOSTNAME;
const username = process.env.USER;
const password = process.env.PASSWORD;
const database = process.env.DATABASE;

const mysql = require('mysql');

let conn = null;
const tablename = 'course';
let fields = ['course_id', 'course_code', 'course_desc'];

function connect() {
	conn = mysql.createPool({
		host: hostname,
		user: username,
		password: password,
		database: database
	});
}

function disconnect() {
	if (conn != null) {
		conn.destroy();
	}
}

router.get("/", (req, res) => {
	let sql = `SELECT * FROM \`${tablename}\``;
	connect();
	conn.query(sql, (err, rows) => {
		if (err) return res.status(500).json(err);
		return res.json(rows);
	});
});

router.get("/:course_id", (req, res) => {
	let course_id = req.params.course_id;
	let sql = `SELECT * FROM \`${tablename}\` WHERE course_id = ?`;
	connect();
	conn.query(sql, [course_id], (err, rows) => {
		if (err) return res.status(500).json(err);
		return res.json(rows);
	});
});

// ✅ DELETE
router.delete("/:course_id", (req, res) => {
	let course_id = req.params.course_id;
	let sql = `DELETE FROM \`${tablename}\` WHERE course_id = ?`;
	connect();
	conn.query(sql, [course_id], (err, rows) => {
		if (err) return res.status(500).json(err);
		return res.json(rows);
	});
});

router.post("/", (req, res) => {
	let course_code = req.body.course_code;
	let course_desc = req.body.course_desc;

	let sql = `INSERT INTO \`${tablename}\` (course_code, course_desc) VALUES (?, ?)`;

	connect();
	conn.query(sql, [course_code, course_desc], (err, rows) => {
		if (err) return res.status(500).json(err);
		return res.json(rows);
	});
});

router.put("/:course_id", (req, res) => {
	let course_id = req.params.course_id;
	let course_code = req.body.course_code;
	let course_desc = req.body.course_desc;

	let sql = `UPDATE \`${tablename}\` SET course_code=?, course_desc=? WHERE course_id=?`;

	connect();
	conn.query(sql, [course_code, course_desc, course_id], (err, rows) => {
		if (err) return res.status(500).json(err);
		return res.json(rows);
	});
});

module.exports = router;