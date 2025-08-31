import * as SecureStore from 'expo-secure-store';
import { useState } from "react";
import { StyleSheet, Text, TextInput, View, Button } from "react-native";
import { useRouter } from "expo-router";
export default function Index() {
  let [name, setName] = useState('')
  let [pass, setPass] = useState('')
  let [mail, setMail] = useState('')
  let router = useRouter();
  let handleClick = async () => {
  console.log(name, pass, mail);

  try {
    const res = await fetch(`http://192.168.0.106:3001/signin`, {
      method: "POST",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, pass, mail }),
      credentials: "include"
    });

    const data = await res.json();


    if (data.msg) {
      // Store JWT securely
      await SecureStore.setItemAsync('jwt', data.token);

      // Navigate
      router.replace("/(stack)/(main)/(tabs)/friend");
    }
  } catch (error) {
    console.error("Sign-in error:", error);
  }
};
  return (
    <View style={styles.signup_con}>

      <View style={styles.signup_wrap}>


        <View style={styles.input}>
          <TextInput value={name} onChangeText={(text) => setName(text)} placeholder="Username" />
          <TextInput value={pass} onChangeText={(text) => setPass(text)} placeholder="Email" />
          <TextInput value={mail} onChangeText={(text) => setMail(text)} placeholder="Password" secureTextEntry />
        </View>


        <View style={styles.button}>
          <Button title="Sign in" onPress={() => { handleClick() }} />
          <Button title="Go to Sign up" onPress={() => { router.replace("../(auth)/signup") }} />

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


  input: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },


  button: {
    display: "flex",
    justifyContent: "center",
    flexDirection: "column",
    gap: 20,
  }


});