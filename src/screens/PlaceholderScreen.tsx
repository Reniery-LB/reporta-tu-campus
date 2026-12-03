import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface PlaceholderAction {
  label: string;
  onPress: () => void;
}

interface PlaceholderScreenProps {
  title: string;
  subtitle: string;
  stageNote: string;
  actions?: PlaceholderAction[];
}

export function PlaceholderScreen({
  title,
  subtitle,
  stageNote,
  actions = [],
}: PlaceholderScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.badge}>Reporta tu Campus · Base</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          <Text style={styles.note}>{stageNote}</Text>

          {actions.length > 0 ? (
            <View style={styles.actions}>
              {actions.map((action) => (
                <Pressable
                  key={action.label}
                  onPress={action.onPress}
                  style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
                  accessibilityRole="button"
                >
                  <Text style={styles.buttonText}>{action.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF8FF',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C3C5D7',
    padding: 20,
    gap: 10,
  },
  badge: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '600',
    color: '#003FB1',
    backgroundColor: '#DBE1FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#191B23',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: '#434654',
  },
  note: {
    fontSize: 13,
    lineHeight: 19,
    color: '#737686',
  },
  actions: {
    marginTop: 8,
    gap: 10,
  },
  button: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: '#003FB1',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
