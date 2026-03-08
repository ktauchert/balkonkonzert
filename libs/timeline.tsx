import React from "react";
import { Image, ImageSourcePropType, View } from "react-native";
import { Text } from "react-native-paper";
import { BirdData, birdTimeline } from "../data/birdTimeline";
import { getSunrise } from "./sun";

export type BirdStatus = "past" | "current" | "future";

export interface TimelineItem {
  time: string;
  title: string;
  description: React.ReactNode;
  icon?: React.ReactNode;
  iconColor: string;
  lineColor: string;
  status: BirdStatus;
  imageUrl?: string;
}

// Helper to render bird description with image
const renderDescription = (
  imageSource: ImageSourcePropType | null,
  text: string,
) => {
  // const requireString = imagePath ? `../assets/images/${imagePath}` : null;
  // const imageSource = imagePath ? require(requireString as string) : undefined;

  return (
    <View style={{ gap: 12 }}>
      <Text variant="bodySmall" style={{ color: "#666", fontStyle: "italic" }}>
        {text}
      </Text>
      {imageSource ? (
        <Image
          source={imageSource}
          style={{
            width: "100%",
            height: 150,
            borderRadius: 8,
            resizeMode: "cover",
          }}
        />
      ) : (
        <View
          style={{
            width: "100%",
            height: 150,
            borderRadius: 8,
            backgroundColor: "#f0f0f0",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text variant="labelSmall" style={{ color: "#999" }}>
            Bild nicht verfügbar
          </Text>
        </View>
      )}
    </View>
  );
};

// Multi-stop dawn gradient — interpolates between named color stops based on offset.
// Offset range: roughly -80 (deep night) to +10 (full sunrise).
// Stops resemble: black → dark blue → blue-grey → amber → bright yellow
const dawnStops: Array<{ offset: number; h: number; s: number; l: number }> = [
  { offset: -80, h: 240, s: 30, l: 6 }, // near-black with blue tint (deep night)
  { offset: -55, h: 230, s: 60, l: 18 }, // dark navy (middle of night)
  { offset: -40, h: 215, s: 40, l: 36 }, // blue-grey (pre-dawn twilight)
  { offset: -20, h: 42, s: 70, l: 50 }, // golden amber (civil twilight)
  { offset: -5, h: 48, s: 100, l: 60 }, // warm yellow (near sunrise)
  { offset: 0, h: 55, s: 100, l: 65 }, // bright yellow (sunrise)
  { offset: 10, h: 60, s: 100, l: 70 }, // light yellow (after sunrise)
];

function dawnLineColor(offset: number): string {
  // Clamp to range
  const clamped = Math.max(
    dawnStops[0].offset,
    Math.min(dawnStops[dawnStops.length - 1].offset, offset),
  );
  // Find the two surrounding stops
  let lo = dawnStops[0];
  let hi = dawnStops[dawnStops.length - 1];
  for (let i = 0; i < dawnStops.length - 1; i++) {
    if (clamped >= dawnStops[i].offset && clamped <= dawnStops[i + 1].offset) {
      lo = dawnStops[i];
      hi = dawnStops[i + 1];
      break;
    }
  }
  const t =
    lo.offset === hi.offset
      ? 0
      : (clamped - lo.offset) / (hi.offset - lo.offset);
  const h = Math.round(lo.h + t * (hi.h - lo.h));
  const s = Math.round(lo.s + t * (hi.s - lo.s));
  const l = Math.round(lo.l + t * (hi.l - lo.l));
  return `hsl(${h}, ${s}%, ${l}%)`;
}

// Builds the array for the react-native-timeline-flatlist from birdTimeline data
export const getTimeLineData = (): TimelineItem[] => {
  const sunrise = getSunrise();
  const now = new Date();

  return birdTimeline.map((item: BirdData) => {
    const time = new Date(sunrise);
    time.setMinutes(time.getMinutes() + item.offset);

    // Calculate color: multi-stop dawn gradient from near-black night to bright yellow sunrise
    const lineColor = dawnLineColor(item.offset);

    // Calculate icon color based on current time
    // Check if bird is currently singing (within 1 minute)
    const timeDiffMinutes = (now.getTime() - time.getTime()) / (1000 * 60);
    let iconColor: string;
    let status: BirdStatus;

    if (timeDiffMinutes >= 0 && timeDiffMinutes < 1) {
      // Starting right now — amber/orange like a traffic light
      iconColor = "#f39c12";
      status = "current";
    } else if (timeDiffMinutes >= 1) {
      // Already singing — green street light
      iconColor = "#27ae60";
      status = "past";
    } else {
      // Not yet singing — red street light
      iconColor = "#e74c3c";
      status = "future";
    }

    const result: TimelineItem = {
      time: `${time.getHours()}:${time.getMinutes().toString().padStart(2, "0")}`,
      title: item.name,
      description: renderDescription(item.image, item.description),
      iconColor,
      lineColor,
      status,
    };
    if (item.image) {
      result.imageUrl = item.image as string;
    }
    return result;
  });
};
