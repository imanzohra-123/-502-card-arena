import { SafeAreaView, StyleSheet, View } from 'react-native';
import { colors } from '../constants/theme';

export default function Screen({ children, style }) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.inner, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgDeep,
  },
  inner: {
    flex: 1,
    backgroundColor: colors.bgDeep,
  },
});
