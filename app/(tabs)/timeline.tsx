import type { TimelineItem } from "@/libs/timeline";
import { getTimeLineData } from "@/libs/timeline";
import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Card, Surface, Text, useTheme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import Timeline from "react-native-timeline-flatlist";

export default function TimelineScreen() {
  const theme = useTheme();
  const [rawData, setRawData] = useState<TimelineItem[]>(getTimeLineData());

  useEffect(() => {
    const interval = setInterval(() => {
      setRawData(getTimeLineData());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Add icon JSX to timeline data
  const timelineData = rawData.map((item) => ({
    ...item,
    icon: (
      <View
        style={[
          styles.circleBackground,
          { backgroundColor: theme.colors.surface },
        ]}
      >
        <Feather name="twitter" size={16} color={item.iconColor} />
      </View>
    ),
  }));

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <Card style={styles.headerCard}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.title}>
            Timeline
          </Text>
          <Text variant="bodyMedium">
            Gesangsstart der Vögel rund um den Sonnenaufgang.
          </Text>
        </Card.Content>
      </Card>

      <Surface style={styles.timelineSurface} elevation={1}>
        <View style={styles.timelineContainer}>
          {timelineData.length === 0 ? (
            <Text variant="bodyMedium">Keine Timeline-Daten verfügbar.</Text>
          ) : (
            <Timeline
              data={timelineData}
              circleSize={30}
              circleColor="rgba(0,0,0,0)"
              lineColor="rgb(45,156,219)"
              timeContainerStyle={{ minWidth: 52, marginTop: 0 }}
              timeStyle={[
                styles.timeStyle,
                { backgroundColor: theme.colors.primary },
              ]}
              titleStyle={{ color: theme.colors.onSurface, fontWeight: "600" }}
              descriptionStyle={[
                styles.descriptionStyle,
                { color: theme.colors.onSurface },
              ]}
              options={{
                style: { flex: 1, paddingTop: 5 },
              }}
              isUsingFlatlist={true}
              showTime={true}
              innerCircle={"icon"}
            />
          )}
        </View>
      </Surface>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  headerCard: {
    borderRadius: 12,
  },
  timelineSurface: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
  },
  timelineContainer: {
    flex: 1,
    minHeight: 300,
  },
  title: {
    marginBottom: 4,
  },
  timeStyle: {
    textAlign: "center",
    color: "white",
    padding: 5,
    borderRadius: 13,
    overflow: "hidden",
  },
  descriptionStyle: {
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  circleBackground: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
});
