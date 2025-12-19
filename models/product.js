const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    product_id: {
        type:String,
        unique:true,
        required:true
    },
    product_name: String,
    brand: String,
    cost:String
});

module.exports = mongoose.model("Product: ",productSchema);
