import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import * as Progress from "react-native-progress";

export default function ProfileScreen() {
  const { user } = useLocalSearchParams();
  const userString = Array.isArray(user) ? user[0] : user;
  const profile = userString ? JSON.parse(userString) : null;
  const [selectedTitle, setSelectedTitle] = useState(
    profile && profile.titles && profile.titles.length > 0
      ? profile.titles[0].id
      : null
  );

  if (!user || (Array.isArray(user) && user.length === 0)) {
    return (
      <View style={styles.scrollContainer}>
        <Text>No user data. Please search for a user first.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.headerSection}>
        <Image
          source={{
            uri: profile.image.versions.large || profile.image.link,
          }}
          style={styles.avatar}
        />
        <Text style={styles.displayName}>{profile.displayname}</Text>
        {/* Title selector */}
        {profile.titles && profile.titles.length > 0 && (
          <View style={{ marginVertical: 8, width: 220 }}>
            <Picker
              selectedValue={selectedTitle}
              onValueChange={(itemValue: any) => setSelectedTitle(itemValue)}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 4,
                color: "#00BABC",
                borderColor: "#00BABC",
                borderWidth: 1,
                borderRadius: 8,
              }}
            >
              {profile.titles.map((title: any) => (
                <Picker.Item
                  key={title.id}
                  label={title.name
                    .replace(/@login/g, profile.login)
                    .replace(/%login/g, profile.login)}
                  value={title.id}
                />
              ))}
            </Picker>
          </View>
        )}
        <Text style={styles.login}>@{profile.login}</Text>
        <Text style={styles.campus}>{profile.campus?.[0]?.name || ""}</Text>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Wallet</Text>
          <Text style={styles.infoValue}>{profile.wallet}</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Eval-Point</Text>
          <Text style={styles.infoValue}>{profile.correction_point}</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Level</Text>
          <Text style={styles.infoValue}>
            {profile.cursus_users[1]?.level?.toFixed(2) ||
              profile.cursus_users[0]?.level?.toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={styles.sectionBox}>
        <Text style={styles.sectionTitle}>Cursus</Text>
        {profile.cursus_users.map((cursus: any, idx: number) => (
          <View key={idx} style={styles.cursusCard}>
            <Text style={styles.cursusName}>
              {cursus.cursus?.name || ""} ({cursus.grade})
            </Text>
            <Text style={styles.cursusLevel}>
              Level: {cursus.level.toFixed(2)}
            </Text>
            <View>
              {cursus.skills.map((skill: any, sidx: number) => (
                <View key={sidx} style={styles.skillRow}>
                  <Text style={styles.skillName}>{skill.name}</Text>
                  <Progress.Bar
                    progress={skill.level / 21}
                    width={120}
                    color="#00BABC"
                    style={{ marginVertical: 4 }}
                  />
                  <Text style={styles.skillLevel}>
                    {skill.level.toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.sectionBox}>
        <Text style={styles.sectionTitle}>Projects</Text>
        {profile.projects_users.map((item: any, idx: number) => (
          <View key={idx} style={styles.projectCard}>
            <Text style={styles.projectName}>{item.project.name}</Text>
            <Text style={styles.projectStatus}>
              {item.status === "finished"
                ? item["validated?"]
                  ? "✅"
                  : "❌"
                : "⏳"}{" "}
              {item.status}
            </Text>
            <Text style={styles.projectMark}>
              Mark: {item.final_mark ?? "N/A"}
            </Text>
          </View>
        ))}
      </View>

      {/* {profile.achievements?.length > 0 && (
        <View style={styles.sectionBox}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginVertical: 10 }}
          >
            {profile.achievements.map((ach: any, idx: number) => (
              <View key={idx} style={styles.achievementCard}>
                <Image
                  source={{ uri: `https://api.intra.42.fr/v2/${ach.image}` }}
                  style={styles.achievementIcon}
                  defaultSource={require("../../assets/images/icon.png")}
                  onError={(e) =>
                    console.log("Image load error:", e.nativeEvent.error)
                  }
                />
                <Text style={styles.achievementName}>{ach.name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )} */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingTop: 24,
    paddingBottom: 24,
    backgroundColor: "#f8f9fa",
    minWidth: "100%",
  },
  headerSection: { alignItems: "center", marginBottom: 24, width: "100%" },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: "#00BABC",
    marginBottom: 12,
  },
  displayName: { fontSize: 28, fontWeight: "bold", color: "#222" },
  login: { fontSize: 18, color: "#00BABC", marginBottom: 4 },
  campus: { fontSize: 16, color: "#888", marginBottom: 8 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    width: "100%",
  },
  infoCard: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 6,
    padding: 12,
    borderRadius: 12,
    elevation: 2,
    minWidth: 0,
  },
  infoLabel: { fontSize: 14, color: "#888" },
  infoValue: { fontSize: 22, fontWeight: "bold", color: "#222" },
  sectionBox: {
    marginBottom: 24,
    // Remove width: '100%' to allow horizontal scrolling if needed
    // width: '100%',
    // Optionally, set minWidth: 300 or similar if you want a minimum width
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 12,
  },
  cursusCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    elevation: 1,
    width: "100%",
  },
  cursusName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#00BABC",
    marginBottom: 12,
  },
  cursusLevel: { fontSize: 16, color: "#222", marginBottom: 8 },
  skillRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  skillName: { flex: 1, fontSize: 15, color: "#333" },
  skillLevel: {
    marginLeft: 8,
    fontSize: 15,
    color: "#00BABC",
    fontWeight: "bold",
  },
  projectCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    elevation: 1,
    width: "100%",
  },
  projectName: { fontSize: 16, fontWeight: "bold", color: "#222" },
  projectStatus: { fontSize: 14, color: "#888", marginBottom: 2 },
  projectMark: { fontSize: 15, color: "#4cafef", fontWeight: "bold" },
  achievementCard: { alignItems: "center", marginRight: 16, width: 80 },
  achievementIcon: { width: 48, height: 48, marginBottom: 4 },
  achievementName: { fontSize: 12, textAlign: "center", color: "#333" },
});
