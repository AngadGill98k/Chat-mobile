import { Tabs,Stack } from "expo-router";

export default function RootLayout() {
 return (
  <>
    <Tabs screenOptions={{ headerShown: false, tabBarPosition: "top" }}>
            <Tabs.Screen name="friend" options={{ title: "Home" }} />
            <Tabs.Screen name="Search" options={{ title: "Search" }} />
            <Tabs.Screen name="Request" options={{ title: "Request" }} />
    </Tabs>
    
  </>
  );
}
