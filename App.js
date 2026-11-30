import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { colors } from './src/constants/theme';
import GameScreen from './src/screens/GameScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import HomeScreen from './src/screens/HomeScreen';
import ResultScreen from './src/screens/ResultScreen';

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bgDeep,
    card: colors.bgDeep,
    text: colors.text,
    border: colors.border,
    primary: colors.emerald,
  },
};

function getDemoRoute() {
  if (typeof window === 'undefined' || !window.location?.search) {
    return { name: 'Home', params: undefined };
  }
  const params = new URLSearchParams(window.location.search);
  const demo = params.get('demo');
  if (demo === 'result') {
    return {
      name: 'Result',
      params: {
        winner: 'You',
        players: [
          { name: 'You', score: 180 },
          { name: 'Omar', score: 520 },
          { name: 'Sara', score: 505 },
        ],
      },
    };
  }
  if (demo === 'game') {
    return { name: 'Game', params: { gameKey: Date.now() } };
  }
  if (demo === 'history') {
    return { name: 'History', params: undefined };
  }
  return { name: 'Home', params: undefined };
}

const demoRoute = getDemoRoute();

export default function App() {
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName={demoRoute.name}
        screenOptions={{
          headerStyle: { backgroundColor: colors.bgDeep },
          headerTintColor: colors.goldBright,
          headerTitleStyle: { fontWeight: '800' },
          contentStyle: { backgroundColor: colors.bgDeep },
          animation: 'fade_from_bottom',
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Game"
          component={GameScreen}
          options={{ title: '502 Arena' }}
          initialParams={demoRoute.name === 'Game' ? demoRoute.params : undefined}
        />
        <Stack.Screen
          name="Result"
          component={ResultScreen}
          options={{ title: 'Results', headerBackVisible: false }}
          initialParams={demoRoute.name === 'Result' ? demoRoute.params : undefined}
        />
        <Stack.Screen
          name="History"
          component={HistoryScreen}
          options={{ title: 'History' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
