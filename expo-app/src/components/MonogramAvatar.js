import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { COLORS, SERIF } from "../theme";

export default function MonogramAvatar({ name, big = false }) {
  const letter = ((name || "A").trim()[0] || "A").toUpperCase();
  return (
    <View style={[styles.outer, big ? styles.outerBig : styles.outerSmall]}>
      <View style={[styles.inner, big ? styles.innerBig : styles.innerSmall]}>
        <Text style={[styles.letter, big ? styles.letterBig : styles.letterSmall]}>
          {letter}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: 999,
    borderColor: "#e6cb93",
    backgroundColor: "#102019",
    alignItems: "center",
    justifyContent: "center",
  },
  outerSmall: {
    width: 34,
    height: 34,
    borderWidth: 1,
    padding: 2,
  },
  outerBig: {
    width: 96,
    height: 96,
    borderWidth: 1.5,
    padding: 5,
    alignSelf: "center",
    marginBottom: 12,
  },
  inner: {
    width: "100%",
    height: "100%",
    borderRadius: 999,
    borderColor: "rgba(217, 189, 134, 0.45)",
    borderWidth: 1,
    backgroundColor: "#162a22",
    alignItems: "center",
    justifyContent: "center",
  },
  innerSmall: {},
  innerBig: {},
  letter: {
    fontFamily: SERIF,
    fontWeight: "500",
    color: COLORS.gold,
    textAlign: "center",
  },
  letterSmall: {
    fontSize: 16,
    lineHeight: 18,
  },
  letterBig: {
    fontSize: 44,
    lineHeight: 48,
  },
});
