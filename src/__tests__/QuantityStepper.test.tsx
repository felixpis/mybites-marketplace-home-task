import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { QuantityStepper } from '../components/QuantityStepper';

/**
 * Replace react-native before any component is rendered so the broken
 * lazy-getter path in react-native/index.js (mockComponent.js line 42,
 * React-19.1 + RN-0.81 incompatibility) is never triggered.
 * babel-jest hoists this call above the imports at runtime.
 *
 * RNTL only needs StyleSheet.flatten internally; the three stubs below
 * cover all the render / query / event cases in this suite.
 */
jest.mock('react-native', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');

  // babel-jest's hoist plugin runs before TypeScript strips type annotations,
  // so named `type` aliases and generic syntax inside the factory are treated as
  // out-of-scope variable references.  Using `any` avoids those identifiers.
  const flatten = (style: any): any => {
    if (!style) return {};
    if (Array.isArray(style))
      return style.reduce((acc: any, s: any) => ({ ...acc, ...flatten(s) }), {});
    if (typeof style === 'object') return style;
    return {};
  };

  return {
    View: ({ children, ...props }: any) => React.createElement('View', props, children),
    Text: ({ children, ...props }: any) => React.createElement('Text', props, children),
    TouchableOpacity: ({ children, ...props }: any) =>
      React.createElement('TouchableOpacity', props, children),
    StyleSheet: {
      create: (s: any) => s,
      flatten,
      hairlineWidth: 1,
      absoluteFill: {},
      absoluteFillObject: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
    },
  };
});

// render() and fireEvent.press() are async in RNTL v14.
async function renderStepper(props: {
  quantity: number;
  stock: number;
  onIncrement?: () => void;
  onDecrement?: () => void;
}) {
  return render(
    <QuantityStepper
      quantity={props.quantity}
      stock={props.stock}
      onIncrement={props.onIncrement ?? jest.fn()}
      onDecrement={props.onDecrement ?? jest.fn()}
    />,
  );
}

describe('QuantityStepper', () => {
  it('displays the current quantity', async () => {
    const { getByTestId } = await renderStepper({ quantity: 3, stock: 10 });
    expect(getByTestId('quantity-count')).toHaveTextContent('3');
  });

  it('calls onIncrement when the + button is pressed', async () => {
    const onIncrement = jest.fn();
    const { getByTestId } = await renderStepper({ quantity: 2, stock: 10, onIncrement });
    await fireEvent.press(getByTestId('increment-btn'));
    expect(onIncrement).toHaveBeenCalledTimes(1);
  });

  it('calls onDecrement when the − button is pressed', async () => {
    const onDecrement = jest.fn();
    const { getByTestId } = await renderStepper({ quantity: 2, stock: 10, onDecrement });
    await fireEvent.press(getByTestId('decrement-btn'));
    expect(onDecrement).toHaveBeenCalledTimes(1);
  });

  it('disables the + button when quantity equals stock', async () => {
    const { getByTestId } = await renderStepper({ quantity: 5, stock: 5 });
    expect(getByTestId('increment-btn').props.disabled).toBe(true);
  });

  it('shows the 🗑 icon when quantity is 1', async () => {
    const { getByTestId } = await renderStepper({ quantity: 1, stock: 10 });
    expect(getByTestId('decrement-btn')).toHaveTextContent('🗑');
  });

  it('shows the − icon when quantity is greater than 1', async () => {
    const { getByTestId } = await renderStepper({ quantity: 2, stock: 10 });
    expect(getByTestId('decrement-btn')).toHaveTextContent('−');
  });
});
