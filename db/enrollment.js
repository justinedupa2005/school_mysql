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

// GET all enrollments with details
router.get("/", (req, res) => {
    let conn = connect();
    conn.query(`SELECT * FROM \`enrollment\``, (err, rows) => {
        if (err) return res.status(500).json(err);
        return res.json(rows);
    });
});

// SEARCH student by idno
router.get("/student/:idno", (req, res) => {
    let conn = connect();

    const studentSql = `
        SELECT s.*, c.course_code, c.course_desc 
        FROM students s
        LEFT JOIN course c ON s.course_id = c.course_id
        WHERE s.idno = ?
    `;

    conn.query(studentSql, [req.params.idno], (err, studentRows) => {
        if (err) return res.status(500).json(err);

        if (studentRows.length === 0) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const student = studentRows[0];

        const latestEnrollSql = `
            SELECT * 
            FROM enrollment
            WHERE student_id = ?
            AND status = 'enrolled'
            ORDER BY enroll_id DESC
            LIMIT 1
        `;

        conn.query(latestEnrollSql, [student.id], (err2, enrollRows) => {
            if (err2) return res.status(500).json(err2);

            if (enrollRows.length === 0) {
                return res.json({
                    student: student,
                    enroll_id: null,
                    enrolledSubjects: []
                });
            }

            const enroll_id = enrollRows[0].enroll_id;

            const subjectsSql = `
                SELECT so.*, 
                       sub.subjcode, sub.subjdesc, sub.units,
                       CONCAT(t.lastname, ', ', t.firstname) AS teacher_name
                FROM enrollment_details ed
                JOIN subjectoffered so ON ed.suboffid = so.suboffid
                JOIN subjects sub ON so.subjid = sub.subjid
                LEFT JOIN teachers t ON so.teacherid = t.teacherid
                WHERE ed.enroll_id = ?
            `;

            conn.query(subjectsSql, [enroll_id], (err3, subjectRows) => {
                if (err3) return res.status(500).json(err3);

                return res.json({
                    student: student,
                    enroll_id: enroll_id,
                    enrolledSubjects: subjectRows
                });
            });
        });
    });
});

// SEARCH subject offered by edpcode
router.get("/subjectoffered/:edpcode", (req, res) => {
    let conn = connect();
    let sql = `
        SELECT so.*, 
               sub.subjcode, sub.subjdesc, sub.units,
               CONCAT(t.lastname, ', ', t.firstname) AS teacher_name
        FROM \`subjectoffered\` so
        LEFT JOIN \`subjects\` sub ON so.subjid = sub.subjid
        LEFT JOIN \`teachers\` t ON so.teacherid = t.teacherid
        WHERE LOWER(so.edpcode) = LOWER(?)
    `;
    conn.query(sql, [req.params.edpcode.trim()], (err, rows) => {
        if (err) return res.status(500).json(err);
        if (rows.length === 0) return res.status(404).json({ message: 'Subject not found' });
        return res.json(rows[0]);
    });
});


// GET enrollment by enroll_id
router.get("/:enroll_id", (req, res) => {
    let conn = connect();

    const enrollSql = `
        SELECT 
            e.*,
            s.*,
            c.course_code,
            c.course_desc
        FROM enrollment e
        JOIN students s ON e.student_id = s.id
        LEFT JOIN course c ON s.course_id = c.course_id
        WHERE e.enroll_id = ?
    `;

    conn.query(enrollSql, [req.params.enroll_id], (err, rows) => {

        if (err) return res.status(500).json(err);

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Enrollment not found'
            });
        }

        const enrollment = rows[0];

        const subjectsSql = `
            SELECT 
                so.*,
                sub.subjcode,
                sub.subjdesc,
                sub.units,
                CONCAT(t.lastname, ', ', t.firstname) AS teacher_name
            FROM enrollment_details ed
            JOIN subjectoffered so ON ed.suboffid = so.suboffid
            JOIN subjects sub ON so.subjid = sub.subjid
            LEFT JOIN teachers t ON so.teacherid = t.teacherid
            WHERE ed.enroll_id = ?
        `;

        conn.query(subjectsSql, [req.params.enroll_id], (err2, subjectRows) => {

            if (err2) return res.status(500).json(err2);

            return res.json({
                student: enrollment,
                enroll_id: enrollment.enroll_id,
                enrolledSubjects: subjectRows
            });
        });
    });
});

// POST — save enrollment with details
router.post("/", (req, res) => {
    let conn = connect();
    const { student_id, enroll_code, enroll_date, status, amt_paid, subjects } = req.body;

    // Insert into enrollment first
    conn.query(
        `INSERT INTO \`enrollment\`(enroll_code, enroll_date, student_id, status, amt_paid) VALUES(?,?,?,?,?)`,
        [enroll_code, enroll_date, student_id, status, amt_paid],
        (err, result) => {
            if (err) return res.status(500).json(err);
            const enroll_id = result.insertId;

            // Insert each subject into enrollment_details
            if (subjects && subjects.length > 0) {
                const values = subjects.map(s => [enroll_id, s.suboffid]);
                conn.query(
                    `INSERT INTO \`enrollment_details\`(enroll_id, suboffid) VALUES ?`,
                    [values],
                    (err2) => {
                        if (err2) return res.status(500).json(err2);
                        return res.json({ message: 'Enrolled successfully', enroll_id });
                    }
                );
            } else {
                return res.json({ message: 'Enrolled successfully', enroll_id });
            }
        }
    );
});

// DELETE enrollment
router.delete("/:enroll_id", (req, res) => {
    let conn = connect();
    conn.query(`DELETE FROM \`enrollment_details\` WHERE enroll_id = ?`,
        [req.params.enroll_id], (err) => {
        if (err) return res.status(500).json(err);
        conn.query(`DELETE FROM \`enrollment\` WHERE enroll_id = ?`,
            [req.params.enroll_id], (err2, rows) => {
            if (err2) return res.status(500).json(err2);
            return res.json(rows);
        });
    });
});

module.exports = router;