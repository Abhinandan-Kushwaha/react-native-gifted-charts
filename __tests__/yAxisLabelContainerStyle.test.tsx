import React from 'react';
import renderer, {act} from 'react-test-renderer';
import {StyleSheet, View} from 'react-native';
import {BarChart} from '../src/BarChart';
import {yAxisSides} from 'gifted-charts-core';

// Issue #1049: with yAxisSide RIGHT, the left spacer next to each horizontal
// rule must stay 0 wide even when yAxisLabelContainerStyle sets a width.

jest.useFakeTimers();

const MARKER = 'rgb(1, 2, 3)';
const data = [{value: 20}, {value: 45}, {value: 30}];

const renderBarChart = (props: object) => {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(
      <BarChart
        data={data}
        yAxisSide={yAxisSides.RIGHT}
        yAxisLabelContainerStyle={{width: 80, borderColor: MARKER}}
        {...props}
      />,
    );
  });
  const styled = tree.root
    .findAllByType(View)
    .map(node => StyleSheet.flatten(node.props.style) ?? {})
    .filter(style => style.borderColor === MARKER);
  act(() => tree.unmount());
  return {
    spacers: styled.filter(style => style.position !== 'absolute'),
    labels: styled.filter(style => style.position === 'absolute'),
  };
};

describe('yAxisLabelContainerStyle with yAxisSide RIGHT', () => {
  it('keeps the left spacers 0 wide when a width is given', () => {
    const {spacers, labels} = renderBarChart({});
    expect(spacers.length).toBeGreaterThan(0);
    spacers.forEach(style => expect(style.width).toBe(0));
    expect(labels.length).toBeGreaterThan(0);
    labels.forEach(style => expect(style.width).toBe(80));
  });

  it('keeps the extra-height spacer at the top 0 wide too', () => {
    const {spacers} = renderBarChart({yAxisExtraHeight: 20});
    expect(spacers.length).toBeGreaterThan(0);
    spacers.forEach(style => expect(style.width).toBe(0));
  });
});
