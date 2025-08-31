import { View, Text, TextInput, FlatList, Button } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import * as SecureStore from 'expo-secure-store';
import { useFocusEffect } from 'expo-router';
export default function Request() {
    let [request, setrequest] = useState<any>([])
    let [token, setToken] = useState("")
    useFocusEffect(
    useCallback(() => {
      const fetchRequests = async () => {
        try {
          const token = await SecureStore.getItemAsync('jwt');
          if (!token) return;
          setToken(token);

          const res = await fetch('http://192.168.0.106:3001/request', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          });

          const data = await res.json();
          console.log('Requests:', data);

          if (data.msg) {
            setrequest(data.request);
          }
        } catch (e) {
          console.error('Error fetching requests:', e);
        }
      };

      fetchRequests();
    }, [])
  );

    let [Search, setSearch] = useState("")
    let handleSearch = (text: string) => {
        
    }

    let handleaccept = (friend: any) => {
        fetch(`http://192.168.0.106:3001/accept_request`,{
            method:"POST",
            headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},
            body:JSON.stringify({friend})
        })
        .then(res=>res.json())
        .then(data=>{
            console.log(data)
            if(data.msg){
                //logic to rmeove req from list
            }
        })
    }
    let handlereject = (friend: any) => {
 
    }
    return (
        <>
            <View>
                <TextInput value={Search} onChangeText={(text) => { setSearch(text); handleSearch(text) }} placeholder='Search' />
            </View>
            {request && (<>
                <FlatList data={request} renderItem={({ item }) => {
                    return (
                        <>
                            <View >
                                <Text>{item.name}</Text>
                                <Button title="Accept" onPress={() => { handleaccept(item) }} />
                                <Button title="Reject" onPress={() => { handlereject(item) }} />
                            </View>
                        </>
                    )}} />
            </>)}
                
        </>
    )
}