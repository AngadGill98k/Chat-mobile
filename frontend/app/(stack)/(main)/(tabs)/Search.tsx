import { View, Text, TextInput, Button, FlatList } from 'react-native'
import React, { use, useEffect, useState } from 'react'
import * as SecureStore from 'expo-secure-store';

export default function Search() {
    let [Search, setSearch] = useState("")
    let [list, setlist] = useState<any>([])
    let [token, setToken] = useState("")

    useEffect(() => {
        const fetchToken = async () => {
            try {
                const token = await SecureStore.getItemAsync('jwt');
                if (token) {
                    
                    setToken(token);

                }
            } catch (e) {
                console.error("Error reading token:", e);
            }
        };

        fetchToken();
    }, []);



    let handleSearch = (dostname: string) => {
        if(!dostname) return;
        
        fetch(`http://192.168.0.106:3001/search?name=${encodeURIComponent(dostname)}`, {
            method: "GET",
            headers: { 'Content-Type': 'application/json' },
            // body:JSON.stringify({text})
        })
            .then(res => res.json())
            .then(data => {
                console.log(data)
                if (data.msg) {
                    setlist([data.user])
                }
            })
    }

    let handlePress = (item: any) => {
        let friend = item.id;
        console.log("sending request to", friend)
        fetch(`http://192.168.0.106:3001/send_request`, {
            method: "PUT",
            headers: { 'Content-Type': 'application/json','Authorization':`Bearer ${token}` },
            body: JSON.stringify({ friend })
        })
            .then(res => res.json())
            .then(data => {
                console.log(data)
                if (data.msg) {

                }
            }) 
    }
    return (
        <>
            <View>
                <TextInput value={Search} onChangeText={(text) => { setSearch(text); handleSearch(text) }} placeholder='Search' />
            </View>


            {list && <FlatList data={list} renderItem={({ item }) => {
                return (
                    <>
                        <View >
                            <Text>{item.name}</Text>
                            <Button title="Add Friend" onPress={() => { handlePress(item) }} />
                        </View>
                    </>
                )
            }} />}
        </>
    )
}