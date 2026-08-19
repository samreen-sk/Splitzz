const mongoose = require("mongoose");

const connetDB = async ()=>{
    try{
        await mongoose.connect(process.env.MONGO_DB_URL);
        console.log("DataBase is connected.");
    }
    catch(err){
        console.error(err.message);
        console.log("DataBase is not connected");
        process.exit(1);
    }
};

module.exports = connetDB;