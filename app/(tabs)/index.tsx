import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { getUserData } from "../services/api";

export default function SearchScreen() {
  const [login, setLogin] = useState("");
  const [loading, setLoading] = useState(false);

  const searchUser = async () => {
    if (!login.trim()) {
      Alert.alert("Error", "Please enter a login");
      return;
    }
    setLoading(true);
    try {
      const user = await getUserData(login.trim().toLowerCase());
      // Handle error responses from the API
      if (user && typeof user === "object" && "status" in user) {
        if (user.status === 404) {
          Alert.alert("Error", "User not found");
          return;
        } else if (user.status === 401) {
          Alert.alert("Error", "Unauthorized");
          return;
        }
      }
      router.push({
        pathname: "/profile",
        params: { user: JSON.stringify(user) },
      });
    } catch (err: any) {

      if (err.status === 404) {
        Alert.alert("ERROR", "User Not Found")
      }
      else if (err.status === 401) {
        Alert.alert("Error", "Unauthorized");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Enter 42 login"
        style={styles.input}
        value={login}
        onChangeText={setLogin}
        editable={!loading}
      />
      <Button title="Search" onPress={searchUser} disabled={loading} />
      {loading && (
        <ActivityIndicator
          size="large"
          color="#00BABC"
          style={{ marginTop: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  input: { borderWidth: 1, padding: 10, marginBottom: 10 },
});
