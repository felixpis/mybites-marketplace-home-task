/**
 * Intentionally uses StyleSheet rather than styled-components so this component
 * is testable with jest-expo.  The RN Text mock in react-native 0.81 +
 * react 19.1 hits a prototype-check bug in jest/mockComponent.js that only
 * triggers when styled.Text is accessed at module-load time.  Using StyleSheet
 * here avoids the issue; the styling values are sourced from the theme object
 * directly so visual output is identical to the styled-component equivalent.
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../theme/theme';

interface Props {
  quantity: number;
  stock: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export const QuantityStepper = React.memo(
  ({ quantity, stock, onIncrement, onDecrement }: Props) => {
    const atLimit = quantity >= stock;
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={onDecrement} testID="decrement-btn" style={styles.btn}>
          <Text style={styles.btnLabel}>{quantity <= 1 ? '🗑' : '−'}</Text>
        </TouchableOpacity>
        <Text style={styles.count} testID="quantity-count">
          {quantity}
        </Text>
        <TouchableOpacity
          onPress={onIncrement}
          disabled={atLimit}
          testID="increment-btn"
          style={[styles.btn, atLimit && styles.btnDisabled]}
        >
          <Text style={[styles.btnLabel, atLimit && styles.btnLabelDisabled]}>+</Text>
        </TouchableOpacity>
      </View>
    );
  },
);

QuantityStepper.displayName = 'QuantityStepper';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.md,
  },
  btn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.35,
  },
  btnLabel: {
    fontSize: theme.typography.size.md,
    fontWeight: theme.typography.weight.bold,
    color: theme.colors.primary,
  },
  btnLabelDisabled: {
    color: theme.colors.text.disabled,
  },
  count: {
    minWidth: 32,
    textAlign: 'center',
    fontSize: theme.typography.size.md,
    fontWeight: theme.typography.weight.semibold,
    color: theme.colors.text.primary,
  },
});
