import { FlatList, StyleSheet, ScrollView, Text, TextInput, View, Pressable } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import * as SecureStore from 'expo-secure-store';
import { router, useFocusEffect } from 'expo-router';
import { io } from "socket.io-client";
import socket from '../../../index';

export default function friend() {
    let [friend, setfriend] = useState<any>([])
    let [Search, setSearch] = useState("")

    let [socketid, setSocket] = useState<any>([null]);
    
    
    useEffect(() => {
      
      socket.on('connect', () => {
      console.log('Connected, socket ID:', socket.id);
      setSocket(socket.id);

    });

    // Optional: handle disconnection
    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });
      return () => {
        socket.disconnect();
      };
    }, [])
    
    // Fetch friend list every time the screen/tab is focused
    useFocusEffect(
        useCallback(() => {
            const fetchFriends = async () => {
                try {
                    const token = await SecureStore.getItemAsync("jwt");
                    console.log("token", token);

                    if (!token) return;

                    console.log("fetching friends with token:", token);
                    const res = await fetch("http://192.168.0.106:3001/dost_list", {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                    });

                    const data = await res.json();
                    console.log("friend list:", data);

                    if (data.msg) {
                        setfriend(data.dost_list);
                    }
                } catch (e) {
                    console.error("Error fetching friends:", e);
                }
            };

            fetchFriends();
        }, [])
    );



    let handlePress = (item: any) => {
        console.log("pressed", item);
        router.push({
            pathname: "/(stack)/(main)/(screen)/chat",
           params: { 
    item: JSON.stringify(item), // stringify the object
    socketid
  }, // directly pass the object
        });
    }
    return (
        <>
            <View>
                <TextInput value={Search} onChangeText={(text) => setSearch(text)} placeholder='Search' />
            </View>



            {friend && <FlatList data={friend} renderItem={({ item }) => {
                return (
                    <>
                        <Pressable onPress={() => { handlePress(item) }} >
                            <View >
                                <Text>{item.name}</Text>
                            </View>
                        </Pressable>
                    </>
                )
            }} />}

        </>
    )
}

const styles = StyleSheet.create({})