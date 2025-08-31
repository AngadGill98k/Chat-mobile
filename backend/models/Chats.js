const mongoose=require('mongoose')
let messageschema=new mongoose.Schema({
    sender:String,
    message:String,
    name:String,
    timestamp: { type: Date, default: Date.now }
})
let chatschema=new mongoose.Schema({
    chatroom_name:[String],
    messages:[messageschema]
})
let Chats=mongoose.model('Chats',chatschema)
module.exports=Chats