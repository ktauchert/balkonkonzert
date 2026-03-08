import { FeedingStation } from "@/libs/storage";
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Modal, Text, TextInput, useTheme } from "react-native-paper";

export interface FeedingModalProps {
  visible: boolean;
  station?: FeedingStation; // If provided, edit mode; otherwise add mode
  onSave: (station: Omit<FeedingStation, "createdAt" | "updatedAt">) => void;
  onCancel: () => void;
}

export default function FeedingModal({
  visible,
  station,
  onSave,
  onCancel,
}: FeedingModalProps) {
  const theme = useTheme();
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [intervalDays, setIntervalDays] = useState("3");

  useEffect(() => {
    if (station) {
      setName(station.name);
      setContent(station.content);
      setIntervalDays(station.intervalDays.toString());
    } else {
      setName("");
      setContent("");
      setIntervalDays("3");
    }
  }, [visible, station]);

  const handleSave = () => {
    if (!name.trim()) {
      alert("Bitte Name eingeben");
      return;
    }

    const days = Math.max(1, parseInt(intervalDays, 10) || 1);

    onSave({
      id: station?.id || "",
      name: name.trim(),
      content: content.trim(),
      intervalDays: days,
      lastFed: station?.lastFed,
    });
  };

  const incrementInterval = () => {
    setIntervalDays(
      (Math.max(1, parseInt(intervalDays, 10) || 0) + 1).toString(),
    );
  };

  const decrementInterval = () => {
    const current = Math.max(1, parseInt(intervalDays, 10) || 1);
    setIntervalDays(Math.max(1, current - 1).toString());
  };

  const isEditMode = !!station;

  return (
    <Modal
      visible={visible}
      onDismiss={onCancel}
      contentContainerStyle={styles.container}
    >
      <View style={[styles.content, { backgroundColor: theme.colors.surface }]}>
        <Text variant="headlineMedium" style={styles.title}>
          {isEditMode ? "Futterstelle bearbeiten" : "Neue Futterstelle"}
        </Text>

        <TextInput
          label="Name"
          value={name}
          onChangeText={setName}
          mode="outlined"
          style={styles.input}
          placeholder="z.B. Vorderhofdach"
        />

        <TextInput
          label="Inhalt / Typ"
          value={content}
          onChangeText={setContent}
          mode="outlined"
          style={styles.input}
          placeholder="z.B. Sonnenblumenkerne, Erdnüsse"
          multiline
          numberOfLines={2}
        />

        <View style={styles.intervalContainer}>
          <Text variant="bodyMedium">Intervall (Tage):</Text>
          <View style={styles.intervalControls}>
            <Button
              mode="outlined"
              onPress={decrementInterval}
              style={styles.intervalButton}
              contentStyle={styles.buttonContent}
            >
              −
            </Button>

            <View style={styles.intervalDisplay}>
              <TextInput
                value={intervalDays}
                onChangeText={setIntervalDays}
                mode="outlined"
                keyboardType="numeric"
                style={styles.intervalInput}
              />
            </View>

            <Button
              mode="outlined"
              onPress={incrementInterval}
              style={styles.intervalButton}
              contentStyle={styles.buttonContent}
            >
              +
            </Button>
          </View>
        </View>

        <View style={styles.buttonGroup}>
          <Button
            mode="outlined"
            onPress={onCancel}
            style={styles.cancelButton}
          >
            Abbrechen
          </Button>
          <Button
            mode="contained"
            onPress={handleSave}
            style={styles.saveButton}
            buttonColor="#2f6f4f"
          >
            {isEditMode ? "Aktualisieren" : "Hinzufügen"}
          </Button>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  content: {
    borderRadius: 12,
    padding: 20,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    marginBottom: 16,
    fontWeight: "700",
  },
  input: {
    marginBottom: 12,
  },
  intervalContainer: {
    marginBottom: 16,
  },
  intervalControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    gap: 12,
  },
  intervalButton: {
    minWidth: 48,
    borderRadius: 8,
  },
  buttonContent: {
    height: 40,
    justifyContent: "center",
  },
  intervalDisplay: {
    width: 70,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  intervalInput: {
    textAlign: "center",
    fontSize: 16,
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-end",
    marginTop: 12,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
  },
});
