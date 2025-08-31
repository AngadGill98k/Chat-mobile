const mongoose = require('mongoose');
let userschema=new mongoose.Schema({
    name:String,
    password:String,
    mail:String,
    dost_list:[{friend_id:String,chatroom_id:String}],
    request:[String]
})
const User=mongoose.model('User',userschema);
module.exports =User