import * as SecureStore from 'expo-secure-store';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View, Text, Button, TextInput, ScrollView, FlatList } from 'react-native';
import socket from '../../../index';
export default function Chat() {
  const { item, socketid } = useLocalSearchParams<{ item: string, socketid: string, socket: any }>();

  const friend = item ? JSON.parse(item) : null;
  let [messages, setMessages] = useState<any[]>([])
  console.log("item in chat", friend, socketid);
  let [token, setToken] = useState("")

  useFocusEffect(
    useCallback(() => {
      const fetchFriends = async () => {
        try {
          const token = await SecureStore.getItemAsync("jwt");
          console.log("token", token);

          if (!token) return;


          const res = await fetch("http://192.168.0.106:3001/msg_ret", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
            body: JSON.stringify(friend)
          });

          const data = await res.json();
          console.log("mesagees", data);

          if (data.msg) {
             setMessages(data.message);
          }
          const userRes = await fetch("http://192.168.0.106:3001/user", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        const userData = await userRes.json();
        console.log("user data", userData);

        if (userData.user) {
          setUserid(userData.user);
        }
        socket.emit('join_room', { roomid:friend.chatroom_id });

        socket.on("receive_msg", (data) => {
        console.log("Received message:", data);
        setMessages((prev) => [...prev, data]); // append new message
        });



        } catch (e) {
          console.error("Error fetching friends:", e);
        }
      };

      fetchFriends();
      return () => {
      console.log("Leaving room:", friend.chatroom_id);
      socket.emit("leave_room", { roomid: friend.chatroom_id });
    };
    }, [])
  );

  let [user, setUserid] = useState("")


  let [msg, setMsg] = useState("")
  let sendMessage = async () => {
    if (msg.trim() === "") return;
    console.log("sending message:", user);
    socket.emit('send_msg',{msg,friend,socketid,user:user})
  }
//   useEffect(() => {
//   if (!socket) return;

//   // listen for messages
//   socket.on("receive_msg", (data:any) => {
//     console.log("Message received:", data);

//     // update chat state
//     setMessages((prev) => [...prev, data]);
//   });

//   // cleanup listener when component unmounts
//   return () => {
//     socket.off("receive_msg");
//   };
// }, [socket]);
  return (
    <>
      {/* <Button title="Go Back" onPress={() => router.back()} /> */}
      <View>
       
             <FlatList
        
        data={messages} // <-- array is inside `message`
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View >
            <Text >
              {item.sender}  {item.name}: {item.message} 
            </Text>
          </View>
        )}
       
      />

         
       



        <View>
          <TextInput placeholder=" typeMessage" value={msg} onChangeText={(text) => setMsg(text)} onSubmitEditing={sendMessage} returnKeyType="send" />
        </View>
      </View>
    </>
  );
}
