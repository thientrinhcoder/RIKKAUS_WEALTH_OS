import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from 'react-native-paper';

import { BREAKPOINTS } from '@/ui/responsive';
import { radius, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

export interface AdminColumn {
  label: string;
  /** Relative width in the table layout. */
  flex?: number;
}

export interface AdminRow {
  key: string;
  cells: ReactNode[];
  onPress?: () => void;
  accessibilityLabel?: string;
  testID?: string;
}

/** True from 1024px, where the admin lists become tables (design D5, D7, D8). */
export function useWideAdminLayout(): boolean {
  return useWindowDimensions().width >= BREAKPOINTS.desktop;
}

/**
 * The admin lists' layout: a table with a header row from 1024px, and below that one labelled
 * card per row, each cell under its column name. Feature-local: only the admin portal uses it.
 */
export function AdminTable({
  columns,
  rows,
  footer,
  testID,
}: {
  columns: AdminColumn[];
  rows: AdminRow[];
  footer?: ReactNode;
  testID?: string;
}) {
  const theme = useAppTheme();
  const wide = useWideAdminLayout();
  const muted = { color: theme.colors.onSurfaceVariant };

  return (
    <View
      style={[
        styles.frame,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant },
      ]}
      testID={testID}
    >
      {wide ? (
        <View
          style={[styles.row, styles.header, { borderBottomColor: theme.colors.outlineVariant }]}
        >
          {columns.map((column) => (
            <Text
              key={column.label}
              style={[styles.cell, { flex: column.flex ?? 1 }, muted]}
              variant="labelMedium"
            >
              {column.label}
            </Text>
          ))}
        </View>
      ) : null}

      {rows.map((row, index) => {
        const content = wide ? (
          <View style={styles.row}>
            {row.cells.map((cell, cellIndex) => (
              <View
                key={columns[cellIndex].label}
                style={[styles.cell, { flex: columns[cellIndex].flex ?? 1 }]}
              >
                {typeof cell === 'string' ? <Text variant="bodyMedium">{cell}</Text> : cell}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.card}>
            {row.cells.map((cell, cellIndex) =>
              cellIndex === 0 ? (
                <View key={columns[0].label}>
                  {typeof cell === 'string' ? <Text variant="titleSmall">{cell}</Text> : cell}
                </View>
              ) : (
                <View key={columns[cellIndex].label} style={styles.labelled}>
                  <Text style={[styles.label, muted]} variant="bodySmall">
                    {columns[cellIndex].label}
                  </Text>
                  <View style={styles.value}>
                    {typeof cell === 'string' ? <Text variant="bodyMedium">{cell}</Text> : cell}
                  </View>
                </View>
              ),
            )}
          </View>
        );
        const divider =
          index < rows.length - 1
            ? { borderBottomColor: theme.colors.outlineVariant, borderBottomWidth: 1 }
            : null;

        return row.onPress ? (
          <Pressable
            accessibilityLabel={row.accessibilityLabel}
            accessibilityRole="button"
            key={row.key}
            onPress={row.onPress}
            style={({ pressed }) => [
              divider,
              pressed && { backgroundColor: theme.colors.surfaceVariant },
            ]}
            testID={row.testID}
          >
            {content}
          </Pressable>
        ) : (
          <View key={row.key} style={divider} testID={row.testID}>
            {content}
          </View>
        );
      })}

      {footer ? (
        <View style={[styles.footer, { borderTopColor: theme.colors.outlineVariant }]}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radius.card,
    borderWidth: 1,
  },
  header: {
    borderBottomWidth: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 48,
    paddingHorizontal: spacing.sm,
  },
  cell: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
  },
  card: {
    gap: spacing.xs,
    padding: spacing.md,
  },
  labelled: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  label: {
    width: 128,
  },
  value: {
    flex: 1,
  },
  footer: {
    borderTopWidth: 1,
    padding: spacing.sm,
  },
});
