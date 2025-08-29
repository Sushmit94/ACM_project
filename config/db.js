const mongoose  = require('mongoose');
const User = require('../models/User');

const MONGO_URL="mongodb+srv://rishi12345:hihihi@cluster0.qey2ozx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

const connectDB = async () => {
    try{
        await mongoose.connect(MONGO_URL,{
            useNewUrlParser:true,
            useUnifiedTopology:true

        });
        console.log("Mongodb connected succesfully");
        await User.createCollection();
        console.log('User collection created successfully');


    }
    catch(err){
        console.log('MongoBD connection  failed:',err.message);
        process.exit(1);
    }
};

connectDB();
module.exports = connectDB;