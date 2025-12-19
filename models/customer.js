const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema({
    name: String,
    email:{
        type:String,
        unique:true,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    role: {
        type:String,
        enum: ["customer","admin"],
        default:"customer"
    }
});

module.exports = mongoose.model("Customer",customerSchema);