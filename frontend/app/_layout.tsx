import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import * as SecureStore from 'expo-secure-store';
import { useRouter } from "expo-router";
export default function RootLayout() {
  let [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => {
          const fetchToken = async () => {
              try {
                  const token = await SecureStore.getItemAsync('jwt');
                  if(token){
                    
                    let router = useRouter();
                    router.replace("/(stack)/(main)/(tabs)/friend");
                    setLoggedIn(true);
                  }
              } catch (e) {
                  console.error("Error reading token:", e);
              }
          };
  
          fetchToken();
      }, []);
  return (
    <Stack>

      {loggedIn ? <Stack.Screen name="(stack)/(main)" options={{ headerShown: false }} /> :
      <Stack.Screen name="(stack)/(auth)" options={{ headerShown: false }} />}

    </Stack>
  )
}
