require('dotenv').config();
const port = process.env.PORT || 5000
const express = require('express');
const cors = require('cors');
const students = require("./db/students");
const courses = require("./db/courses");
const subjects = require("./db/subjects");
const teachers = require("./db/teachers");
const subjectoffered = require("./db/subjectoffered");
const enrollment = require("./db/enrollment");
const enrollmentlist = require("./db/enrollmentlist");

const app = express();
app.use(cors());
app.use(express.urlencoded({'extended':false}));
app.use(express.json());

app.use('/students',students);
app.use('/courses', courses);
app.use('/subjects', subjects);
app.use('/teachers', teachers);
app.use('/subjectoffered', subjectoffered);
app.use('/enrollment', enrollment);
app.use('/enrollmentlist', enrollmentlist);

app.get("/",(req,res)=>{
	return res.json('hello world')
});

const server = app.listen(port,()=>{
	require('dns').lookup(require('os').hostname(),(err,addr,fam)=>{
		console.log(`listening at http://${addr}:${port}`);
	});
});