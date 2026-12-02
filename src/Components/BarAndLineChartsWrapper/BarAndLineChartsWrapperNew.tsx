import React, {Fragment, useEffect} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  I18nManager,
  NativeScrollEvent,
  Animated,
} from 'react-native';
import {renderHorizSections} from './renderHorizSections';
import {
  chartTypes,
  yAxisSides,
  BarAndLineChartsWrapperTypes,
  useBarAndLineChartsWrapper,
} from 'gifted-charts-core';
import RenderVerticalLinesNew from './renderVerticalLinesNew';

const isCloseToRight = (
  {layoutMeasurement, contentOffset, contentSize}: NativeScrollEvent,
  endReachedOffset: number,
) => {
  return (
    layoutMeasurement.width + contentOffset.x >=
    contentSize.width - endReachedOffset
  );
};

const isCloseToLeft = (
  {layoutMeasurement, contentOffset, contentSize}: NativeScrollEvent,
  endReachedOffset: number,
) => {
  return (
    layoutMeasurement.width + contentOffset.x <=
    contentSize.width - endReachedOffset
  );
};

const AnimatedScrollView = Animated.createAnimatedComponent(
  Animated.ScrollView,
);

const BarAndLineChartsWrapperNew = (props: BarAndLineChartsWrapperTypes) => {
  const {
    chartType,
    containerHeight,
    noOfSectionsBelowXAxis,
    stepHeight,
    labelsExtraHeight,
    yAxisLabelWidth,
    horizontal,
    scrollRef,
    initialSpacing,
    data,
    barWidth,
    xAxisThickness,
    totalWidth,
    disableScroll,
    showScrollIndicator,
    scrollToEnd,
    scrollToIndex,
    scrollAnimation,
    indicatorColor,
    spacing,
    renderChartContent,
    remainingScrollViewProps,
    endSpacing,
    hideAxesAndRules,

    showXAxisIndices,
    xAxisIndicesHeight,
    xAxisIndicesWidth,
    xAxisIndicesColor,

    pointerConfig,
    getPointerProps,
    pointerIndex,
    pointerX,
    pointerY,

    onEndReached,
    onStartReached,
    endReachedOffset,
    onMomentumScrollEnd,
    onScrollEndDrag,
    nestedScrollEnabled,
    extraWidthDueToDataPoint = 0, // extraWidthDueToDataPoint will be receved from props onlhy in case of LineCharts, for other charts it will be undefined and will default to 0
    indexOffset = 0,
    batchSize = data.length,
    renderLabelContent = () => null,
    renderPointerCanvas,
    currentScrollX
  } = props;

  const {
    containerHeightIncludingBelowXAxis,
    xAxisLabelsVerticalShift,
    trimYAxisAtTop,
    yAxisExtraHeight,
    overflowTop,
    xAxisLabelsHeight,
    xAxisTextNumberOfLines,
    actualContainerWidth,
    transformForHorizontal,
    horizSectionProps,
    referenceLinesOverChartContent,
    setCanMomentum,
    isCloseToStart,
    isCloseToEnd,
    canMomentum,
    yAxisAtTop,
    yAxisThickness,
    yAxisSide,
    showVerticalLines,
    verticalLinesProps,
  } = useBarAndLineChartsWrapper({...props, isRTL: I18nManager.isRTL});

  useEffect(() => {
    if (pointerConfig && getPointerProps) {
      getPointerProps({pointerIndex, pointerX, pointerY});
    }
  }, [pointerIndex, pointerX, pointerY]);

  /*******************************************************************************************************************************************/
  /*******************************************************************************************************************************************/

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      height:
        containerHeightIncludingBelowXAxis +
        labelsExtraHeight +
        xAxisLabelsVerticalShift +
        (trimYAxisAtTop ? 0 : yAxisExtraHeight) +
        50 -
        overflowTop,
      marginTop: trimYAxisAtTop ? containerHeight / 20 : 0,
      marginBottom:
        (xAxisLabelsHeight ?? xAxisTextNumberOfLines * 18) -
        55 -
        xAxisLabelsVerticalShift, //This is to not let the Things that should be rendered below the chart overlap with it
    },
  });

  return (
    <View
      style={[
        styles.container,
        horizontal && {
          width: actualContainerWidth,
          transform: transformForHorizontal,
        },
      ]}>
      {hideAxesAndRules !== true
        ? renderHorizSections({
            ...horizSectionProps,
            onlyReferenceLines: false,
            renderReferenceLines: !referenceLinesOverChartContent,
          })
        : null}
      <AnimatedScrollView
        onScrollBeginDrag={() => {
          setCanMomentum(true);
        }}
        onScrollEndDrag={evt => {
          let direction = 0;

          if (isCloseToLeft(evt.nativeEvent, endReachedOffset)) {
            direction = -1;
          } else if (isCloseToRight(evt.nativeEvent, endReachedOffset)) {
            direction = 1;
          }

          if (onScrollEndDrag) {
            onScrollEndDrag(evt, direction as -1 | 1);
          }
        }}
        nestedScrollEnabled={nestedScrollEnabled}
        onMomentumScrollEnd={({nativeEvent}) => {
          if (onMomentumScrollEnd) {
            onMomentumScrollEnd();
          }
          if (isCloseToEnd(nativeEvent) && canMomentum) {
            onEndReached ? onEndReached() : null;
            setCanMomentum(false);
          }
          if (isCloseToStart(nativeEvent) && canMomentum) {
            onStartReached ? onStartReached() : null;
            setCanMomentum(false);
          }
        }}
        scrollEventThrottle={
          props.scrollEventThrottle ? props.scrollEventThrottle : 16
        }
        horizontal
        ref={scrollRef}
        style={[
          {
            marginLeft:
              horizontal && !yAxisAtTop
                ? -yAxisThickness -
                  (props.width ? 20 : 0) -
                  (data[data.length - 1]?.barWidth ?? barWidth ?? 0) / 2
                : yAxisSide === yAxisSides.RIGHT
                  ? 0
                  : yAxisLabelWidth + yAxisThickness,
            position: 'absolute',
            bottom: chartType === chartTypes.LINE_BI_COLOR ? 0 : xAxisThickness,
          },
          (!!props.width || chartType === chartTypes.BUBBLE) && {
            width: (props.width ?? totalWidth) + extraWidthDueToDataPoint,
          },
          horizontal && {
            width:
              (props.width ?? totalWidth) + (props.width ? endSpacing : -20),
          },
        ]}
        contentContainerStyle={[
          {
            height:
              containerHeightIncludingBelowXAxis +
              yAxisExtraHeight +
              labelsExtraHeight +
              (50 + xAxisLabelsVerticalShift),
            width:
              Math.max(props.width ?? 0, totalWidth - spacing + endSpacing) +
              extraWidthDueToDataPoint,
            paddingLeft: initialSpacing,
            paddingBottom:
              noOfSectionsBelowXAxis * stepHeight + labelsExtraHeight,
            alignItems: 'flex-end',
          },
          !props.width && {width: totalWidth},
        ]}
        scrollEnabled={!disableScroll}
        showsHorizontalScrollIndicator={showScrollIndicator}
        indicatorStyle={indicatorColor}
        onContentSizeChange={() => {
          if (scrollRef.current && scrollToEnd) {
            scrollRef.current.scrollToEnd({animated: scrollAnimation});
          } else if (scrollRef.current && scrollToIndex) {
            scrollRef.current.scrollTo({
              x:
                initialSpacing +
                ((barWidth ?? 0) + spacing) * scrollToIndex -
                spacing,
              animated: scrollAnimation,
            });
          }
        }}
        {...remainingScrollViewProps}>
        <Fragment>
          <View
            style={{
              width: totalWidth,
              height: containerHeight,
            }}>
            {renderLabelContent()}
          </View>
          
          {
            // Only For Line Charts-
            chartType === chartTypes.LINE &&
              data.map((item: any, index: number) => {
                if (
                  index < indexOffset ||
                  index > indexOffset + batchSize
                )
                  return null;
                return showXAxisIndices || item.showXAxisIndex ? (
                  <View
                    key={index + '' + item.value}
                    style={{
                      position: 'absolute',
                      height: xAxisIndicesHeight,
                      width: xAxisIndicesWidth,
                      backgroundColor: xAxisIndicesColor,
                      bottom: 60 - xAxisIndicesHeight / 2,
                      left:
                        index * spacing +
                        (initialSpacing - xAxisIndicesWidth / 2) -
                        3,
                    }}
                  />
                ) : null;
              })
          }
          {pointerConfig ? renderPointerCanvas?.() : null}
        </Fragment>
      </AnimatedScrollView>
      {renderChartContent(containerHeightIncludingBelowXAxis)}
      {showVerticalLines ? (
            <RenderVerticalLinesNew {...verticalLinesProps} currentScrollX={currentScrollX} yAxisLabelWidth={yAxisLabelWidth} yAxisThickness={yAxisThickness} width={props.width} parentWidth={props.parentWidth} />
          ) : null}
      {referenceLinesOverChartContent
        ? renderHorizSections({...horizSectionProps, onlyReferenceLines: true})
        : null}
      {horizSectionProps.floatingYAxisLabels &&
        renderHorizSections({...horizSectionProps, onlyLabels: true})}
    </View>
  );
};

export default BarAndLineChartsWrapperNew;
