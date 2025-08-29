const express = require('express');
const app = express();

const connectDB = require('./config/db');
connectDB();

app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.get('/',(req,res)=>{
    res.send("Hello");
});

app.listen(3000);