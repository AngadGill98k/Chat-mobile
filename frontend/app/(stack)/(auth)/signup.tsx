import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, TextInput, View, Button } from "react-native";

export default function Index() {
  const [name, setName] = useState("");
  const [pass, setPass] = useState("");
  const [mail, setMail] = useState("");

  const handleClick = () => {
    console.log("Sending signup:", { name, mail, pass });
    fetch("http://192.168.0.106:3001/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({  name,  mail,  pass }),
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => console.log("Response:", data))
      .catch((err) => console.log("Fetch error:", err));
  };

  return (
    <View style={styles.signup_con}>
      <View style={styles.signup_wrap}>
        <View style={styles.input}>
          <TextInput value={name} onChangeText={setName} placeholder="Username" />
          <TextInput value={mail} onChangeText={setMail} placeholder="Email"  />
          <TextInput value={pass} onChangeText={setPass} placeholder="Password" secureTextEntry  />
        </View>

        <View style={styles.button}>
          <Button title="Sign Up" onPress={handleClick} />
          <Button title="Go to Sign In" onPress={() => {router.replace("../(auth)/signin")}} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({

  signup_con: {
    height: "100%",
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },


  signup_wrap: {
    height: "70%",
    width: "80%",
    boxSizing: "border-box",
    gap: 30,
  },


  input:{
    display:"flex",
    flexDirection:"column",
    gap:20,
  },


  button:{
    display:"flex",
    justifyContent:"center",
    flexDirection:"column",
    gap:20,
  }


});