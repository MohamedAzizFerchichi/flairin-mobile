import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { palette, radii, spacing } from '../theme';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
}

export default function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 260,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxxl,
    marginVertical: spacing.xl,
    marginHorizontal: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
  },
  iconContainer: {
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: palette.ink,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: palette.inkMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
