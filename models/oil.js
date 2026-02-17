const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const oilSchema = new Schema({
    oilname: String,
    image: {
        url: String,   
        filename:String
    },
    price: Number,
});

const oil = mongoose.model("Oil", oilSchema);  //oil is the schema name 

module.exports = oil;
