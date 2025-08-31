const express=require("express");
const path=require("path");
const app=express();
const PORT=3001


const http=require("http")
const server=http.createServer(app)
const {Server}=require("socket.io")
const io = new Server(server, {
  cors: {
    origin: "http://localhost:8081/",
    methods: ["GET", "POST","PUT","DELETE"],
    credentials: true,
  },
});





app.use(express.json());
app.use(express.static(path.join(__dirname,"public")));


const bcrypt=require("bcrypt");
const mongoose=require("mongoose");
mongoose.connect("mongodb://127.0.0.1:27017/mobile-chat")
    .then(()=>{
        console.log("db connected");
    })
    .catch((err)=>{
        console.log(err);
    })
let User=require("./models/User");
let Chats=require("./models/Chats");







const cors=require("cors");
app.use(cors({
    origin: "http://localhost:8081",
    credentials:true
}));


const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const jwt = require('jsonwebtoken');
const SECRET_KEY = 'your_jwt_secret_key';


passport.use(new LocalStrategy({
  usernameField: 'mail',
  passwordField: 'pass' 
},async (mail, pass, done) => { 
  const user = await User.findOne({ mail });
  
  if (!user) return done(null, false, { message: 'Incorrect username.' });
  const hashedpass=await bcrypt.compare(pass,user.password);
  if (!hashedpass) return done(null, false, { message: 'Incorrect password.' });
 
  return done(null, user);
}));



const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: SECRET_KEY,
};
passport.use(new JwtStrategy(opts, async(jwt_payload, done) => {

  const user = await User.findById(jwt_payload.id)

  if (user) {
    return done(null, user._id);
  } else {
    return done(null, false);
  }
}));


app.use(passport.initialize());



const multer=require("multer");

const storage=multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,"uploads");
    },
    filename:(req,file,cb)=>{
        cb(null, Date.now()+file.originalname);
    }
})
const upload=multer({storage:storage});


app.use('/uploads', express.static('uploads'));







function ensureAuth(req, res, next) {
    if (req.isAuthenticated()) return next(); // ✅ User is logged in
    return res.status(401).json({ msg: 'You must be logged in' });
}



io.on('connection', (socket) => {
    console.log('A new user connected:', socket.id);

    socket.on("join_room", (data) => {
    const roomid = data.roomid;   // extract value
    console.log("joining room", roomid);

    socket.join(roomid);
    console.log(`Socket ${socket.id} joined room: ${roomid}`);
});




    socket.on('send_msg', async (data) => {
    const { socketid,friend,msg,user } = data;
      let roomId=friend.chatroom_id
      let sender=JSON.stringify(user)
      sender=user._id
      console.log("data received",user)
      let timestamp=new Date()
      console.log(`Message from ${sender} to room ${roomId}: ${msg}`);
    // 1. Emit message to everyone in room
    io.to(roomId).emit('receive_msg', { sender, message:msg, timestamp,name:user.name });

    // 2. Store in DB
    try {
      let name=await User.findById(user)
      const chatroom=await Chats.findById({_id:friend.chatroom_id});
      chatroom.messages.push({
        sender: user,
        message: msg,
        name:name.name,
        timestamp: new Date()
      });
      await chatroom.save();

      console.log('Message saved to DB');
    } catch (err) {
      console.error('Error saving message:', err);
    }
  });


    socket.on("leave_room", ({ roomid }) => {
    socket.leave(roomid);
    console.log(`User ${socket.id} left room ${roomid}`);
  });








    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});


// Start the server
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

app.get('/user',passport.authenticate('jwt', { session: false }), async(req, res) => {
      console.log("req came ",req.user)
        let userid=req.user
        let user =await User.findById(userid).select('name _id');
        
        res.json({ msg:true,user }); // From Passport session
    
});


app.post('/signup', async (req, res) => {

    let data = req.body
    console.log(data)
    let hashed = await bcrypt.hash(data.pass, 10);
    let user = new User({
        name: data.name,
        password: hashed,
        mail: data.mail,
        dost_list: [],
        request: []
    })
    await user.save()
    res.json({ msg: 'true' })
})
app.post('/signin', (req, res, next) => {
    passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ message: info.message || 'Login failed' });
    }
    const payload = { id: user.id, username: user.username };
    const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });
    
    return res.json({ message: 'Login successful', token,msg:true });

  })(req, res, next);

});

app.get('/search', async (req, res) => {
    
    let {name} = req.query
    console.log("searching for", name)
    let user = await User.findOne({ name: name })
    if (user) {
        res.json({ msg: 'found', user:{id:user._id,name:user.name} })
    } else {
        res.json({ msg: 'not found' })
    }
})

app.put('/send_request',passport.authenticate('jwt', { session: false }), async (req, res) => {
    let {friend} = req.body
    console.log(friend)
    let sender = req.user
    
    let receiver = await User.findById(friend)
    receiver.request.push(sender)
    receiver.save()
    if (receiver) {

        res.json({ msg: 'req sent' })
    } else {
        res.json({ msg: 'req not sent ' })
    }
})

app.get('/request',passport.authenticate('jwt', { session: false }), async (req, res) => {
    let user_name = req.user 
    
    let user = await User.findOne({ _id: user_name })
    let request = user.request

    if (request) {
       let details = await Promise.all(
    request.map(async (id) => {
        let friend = await User.findById(id).select('name _id');
        return friend;
    })
);
console.log(details);
        res.json({ msg: 'req sent', request:details })
    } else {
        res.json({ msg: 'req not sent ' })
    }
})
// app.get('/user_by_id/:id', async (req, res) => {
//     try {
//         const user = await User.findById(req.params.id).select('name _id');
//         if (!user) return res.status(404).json({ msg: 'User not found' });
//         res.json(user);
//     } catch (err) {
//         res.status(500).json({ msg: 'Error fetching user' });
//     }
// });


app.post('/accept_request',passport.authenticate('jwt', { session: false }), async (req, res) => {
  const receiver = await User.findById(req.user);
  const sender = await User.findById(req.body.friend._id);
  
  if (!receiver || !sender) return res.status(404).json({ msg: 'User not found' });

  // Remove request
  receiver.request = receiver.request.filter(id => id.toString() !== sender._id.toString());

  

  // ✅ STEP: Create a chatroom with both users
  const userIds = [receiver._id.toString(), sender._id.toString()].sort(); // consistent room ID
  const existingChat = await Chats.findOne({ chatroom_name: { $all: userIds } });

  if (!existingChat) {
    const newChat = new Chats({
      chatroom_name: userIds,
      messages: []
    });

    await newChat.save();
   
    // Add each other as friends
  receiver.dost_list.push({friend_id:sender._id,chatroom_id:newChat._id});
  sender.dost_list.push({friend_id:receiver._id,chatroom_id:newChat._id});

  await receiver.save();
  await sender.save();
    console.log('✅ Chatroom created for:', userIds);
  } else {
    console.log('ℹ️ Chatroom already exists for:', userIds);
  }

  res.json({ msg: 'Friend request accepted and chatroom created',msg:true });
});

app.post('/reject_request', async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ msg: 'Unauthorized' });
    }

    const receiver = await User.findById(req.user._id);
    if (!receiver) return res.status(404).json({ msg: 'User not found' });

    receiver.request = receiver.request.filter(id => id.toString() !== req.body.id);
    await receiver.save();

    res.json({ msg: 'Friend request rejected',msg:true });
});
 


app.get('/dost_list',passport.authenticate('jwt', { session: false }), async (req, res) => {
    let user_name = req.user
   
    let user = await User.findOne({ _id: user_name })
    let dost_list = user.dost_list

    if (dost_list) {
      let details = await Promise.all(
      dost_list.map(async (id) => {
        let friend_id=id.friend_id
      let friend = await User.findById(friend_id).select('name _id').lean();
      friend.chatroom_id=id.chatroom_id
      return friend;
      })
      );
        res.json({ msg: true, dost_list:details })
    } else {
        res.json({ msg: 'dsot list not sent ' })
    }
})

app.post('/adding_m', async (req, res) => {
    let { user_name, dost_name, message } = req.body;
    // Find the chatroom that contains both user_name and dost_name, regardless of order
    let foundchatroom = await Chats.findOne({
        chatroom_name: { $all: [user_name, dost_name] }  // Matches both names in any order
    });

    if (foundchatroom) {
        // Add the new message to the chatroom
        foundchatroom.messages.push({
            sender: user_name,
            message: message,
            timestamp: new Date()
        });

        // Save the updated chatroom
        await foundchatroom.save();
        res.json({ msg: 'Message added' });
    } else {
        res.json({ msg: 'Chatroom not found or message not added' });
    }
});


app.post('/msg_ret', async (req, res) => {
    
    let  friend  = req.body
    console.log("asdasd",friend)
    let foundchatroom = await Chats.findById({_id:friend.chatroom_id});
       
    if (foundchatroom) {
        
        let message = foundchatroom.messages 
        console.log(message)
            res.json({ msg: true, message })
     } else {
            res.json({ msg: 'msg not ret ' })
        }
    

})
app.get('/messages/:roomId', async (req, res) => {
  const roomUsers = req.params.roomId.split('_');

  try {
    const chat = await Chats.findOne({ chatroom_name: { $all: roomUsers } });
    if (chat) {
      return res.json({ messages: chat.messages });
    } else {
      return res.json({ messages: [] }); // No chat yet
    }
  } catch (err) {
    return res.status(500).json({ msg: 'Error fetching messages' });
  }
});

