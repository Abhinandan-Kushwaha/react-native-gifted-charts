import {View} from 'react-native';

export const Pointer = (props: any) => {
  const {
    pointerX,
    pointerYLocal,
    pointerComponent,
    pointerHeight,
    pointerRadius,
    pointerWidth,
    pointerItemLocal,
    pointerColorLocal,
    pointerIndex,
    pointerShiftX
  } = props;
  if (isNaN(pointerYLocal) || typeof pointerYLocal !== 'number') return null;

  return (
    <View
      style={{
        position: 'absolute',
        left: pointerX + 1 + (pointerShiftX || 0),
        top: pointerYLocal - 4,
      }}>
      {pointerComponent ? (
        pointerComponent(pointerItemLocal, pointerIndex)
      ) : (
        <View
          style={{
            height: pointerHeight || pointerRadius * 2,
            width: pointerWidth || pointerRadius * 2,
            marginTop: pointerItemLocal?.pointerShiftY || 0,
            backgroundColor: pointerColorLocal,
            borderRadius: pointerRadius || 0,
          }}
        />
      )}
    </View>
  );
};
