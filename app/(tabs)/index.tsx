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

  const sanitizeLogin = (input: string): string => {
    // Remove special characters, allow only alphanumeric, dots, hyphens, underscores
    return input.toLowerCase().replace(/[^a-z0-9_-]/g, "");
  };

  const validateLogin = (input: string): boolean => {
    // Check if login is between 3 and 20 characters
    return input.length >= 3 && input.length <= 20;
  };

  const handleLoginChange = (text: string) => {
    const sanitized = sanitizeLogin(text);
    setLogin(sanitized);
  };

  const searchUser = async () => {
    const trimmedLogin = login.trim();

    if (!trimmedLogin) {
      Alert.alert("Error", "Please enter a login");
      return;
    }

    if (!validateLogin(trimmedLogin)) {
      Alert.alert("Error", "Login must be between 3 and 20 characters");
      return;
    }

    setLoading(true);
    try {
      const user = await getUserData(trimmedLogin);
      setLogin(""); // Clear input on success
      router.push({
        pathname: "/profile",
        params: { user: JSON.stringify(user) },
      });
    } catch (err: any) {
      const status = err?.response?.status || err?.status;

      if (status === 404) {
        Alert.alert("Error", "User not found");
      } else if (status === 401) {
        Alert.alert("Error", "Unauthorized");
      } else {
        Alert.alert("Error", "An unexpected error occurred");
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
        onChangeText={handleLoginChange}
        editable={!loading}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={20}
      />
      <Button title="Search" onPress={searchUser} disabled={loading} />
      {loading && (
        <ActivityIndicator size="large" color="#00BABC" style={styles.loader} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  input: { borderWidth: 1, padding: 10, marginBottom: 10 },
  loader: { marginTop: 20 },
});
