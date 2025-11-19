import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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
  const [projectTab, setProjectTab] = useState<"pool" | "core">("core");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "validated" | "failed" | "progress"
  >("all");

  if (!user || (Array.isArray(user) && user.length === 0)) {
    return (
      <View style={styles.scrollContainer}>
        <Text>No user data. Please search for a user first.</Text>
      </View>
    );
  }

  // Filter projects by cursus
  const poolProjects = profile.projects_users.filter(
    (item: any) =>
      item.project.parent_id === null && item.cursus_ids.includes(9)
  );
  const coreProjects = profile.projects_users.filter((item: any) =>
    item.cursus_ids.includes(21)
  );

  const projectsByCursus = projectTab === "pool" ? poolProjects : coreProjects;

  // Apply status filter
  const displayedProjects = projectsByCursus.filter((item: any) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "validated")
      return item.status === "finished" && item["validated?"];
    if (statusFilter === "failed")
      return item.status === "finished" && !item["validated?"];
    if (statusFilter === "progress") return item.status !== "finished";
    return true;
  });

  // Count projects by status
  const validatedCount = projectsByCursus.filter(
    (item: any) => item.status === "finished" && item["validated?"]
  ).length;
  const failedCount = projectsByCursus.filter(
    (item: any) => item.status === "finished" && !item["validated?"]
  ).length;
  const progressCount = projectsByCursus.filter(
    (item: any) => item.status !== "finished"
  ).length;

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
        {profile.titles && profile.titles.length > 0 && (
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedTitle}
              onValueChange={(itemValue: any) => setSelectedTitle(itemValue)}
              style={styles.picker}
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
          <Text style={styles.infoLabel}>💰 Wallet</Text>
          <Text style={styles.infoValue}>{profile.wallet}</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>⭐ Points</Text>
          <Text style={styles.infoValue}>{profile.correction_point}</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>📈 Level</Text>
          <Text style={styles.infoValue}>
            {profile.cursus_users[1]?.level?.toFixed(2) ||
              profile.cursus_users[0]?.level?.toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={styles.sectionBox}>
        <Text style={styles.sectionTitle}>🎓 Cursus</Text>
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
        <Text style={styles.sectionTitle}>📁 Projects</Text>

        {/* Cursus tab selector */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, projectTab === "core" && styles.activeTab]}
            onPress={() => setProjectTab("core")}
          >
            <Text
              style={[
                styles.tabText,
                projectTab === "core" && styles.activeTabText,
              ]}
            >
              Common Core ({coreProjects.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, projectTab === "pool" && styles.activeTab]}
            onPress={() => setProjectTab("pool")}
          >
            <Text
              style={[
                styles.tabText,
                projectTab === "pool" && styles.activeTabText,
              ]}
            >
              Pool ({poolProjects.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Status filter */}
        <View style={styles.statusFilterContainer}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === "all" && styles.activeFilterButton,
            ]}
            onPress={() => setStatusFilter("all")}
          >
            <Text
              style={[
                styles.filterText,
                statusFilter === "all" && styles.activeFilterText,
              ]}
            >
              All ({projectsByCursus.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === "validated" && styles.activeFilterButton,
            ]}
            onPress={() => setStatusFilter("validated")}
          >
            <Text
              style={[
                styles.filterText,
                statusFilter === "validated" && styles.activeFilterText,
              ]}
            >
              ✅ Validated ({validatedCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === "failed" && styles.activeFilterButton,
            ]}
            onPress={() => setStatusFilter("failed")}
          >
            <Text
              style={[
                styles.filterText,
                statusFilter === "failed" && styles.activeFilterText,
              ]}
            >
              ❌ Failed ({failedCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === "progress" && styles.activeFilterButton,
            ]}
            onPress={() => setStatusFilter("progress")}
          >
            <Text
              style={[
                styles.filterText,
                statusFilter === "progress" && styles.activeFilterText,
              ]}
            >
              ⏳ In Progress ({progressCount})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Projects list */}
        {displayedProjects.length > 0 ? (
          displayedProjects.map((item: any, idx: number) => (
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
          ))
        ) : (
          <Text style={styles.emptyText}>No projects found</Text>
        )}
      </View>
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
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 12,
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: 16,
    backgroundColor: "#e9ecef",
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: "#00BABC",
  },
  tabText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#666",
  },
  activeTabText: {
    color: "#fff",
  },
  statusFilterContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#e9ecef",
    borderWidth: 1,
    borderColor: "#dee2e6",
  },
  activeFilterButton: {
    backgroundColor: "#00BABC",
    borderColor: "#00BABC",
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  activeFilterText: {
    color: "#fff",
  },
  emptyText: {
    textAlign: "center",
    color: "#888",
    fontSize: 16,
    marginVertical: 20,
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
  pickerContainer: {
    marginVertical: 8,
    width: 220,
    borderWidth: 2,
    borderColor: "#00BABC",
    borderRadius: 10,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  picker: {
    color: "#00BABC",
  },
});
