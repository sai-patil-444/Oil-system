const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new mongoose.Schema({

});

// Apply plugin
userSchema.plugin(passportLocalMongoose);

// Create and export model
module.exports = mongoose.model("User", userSchema);
