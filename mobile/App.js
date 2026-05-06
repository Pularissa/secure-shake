import React, { useEffect, useReducer, useState } from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SplashScreen } from './src/screens/SplashScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { SignupScreen } from './src/screens/SignupScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { EmergencyAlertScreen } from './src/screens/EmergencyAlertScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ContactsScreen } from './src/screens/ContactsScreen';
import { AddContactScreen } from './src/screens/AddContactScreen';
import { TriggersScreen } from './src/screens/TriggersScreen';
import { AlertHistoryScreen } from './src/screens/AlertHistoryScreen';
import AlertSending from './src/screens/AlertSending';
import AlertSuccess from './src/screens/AlertSuccess';
import AlertDetails from './src/screens/AlertDetails';
import { colors } from './src/styles/theme';
import { clearSession, getToken } from './src/services/api';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const initialState = {
  isLoading: true,
  userToken: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'RESTORE_TOKEN':
      return {
        ...state,
        isLoading: false,
        userToken: action.token,
      };
    case 'SIGN_IN':
    case 'SIGN_UP':
      return {
        ...state,
        userToken: action.token,
      };
    case 'SIGN_OUT':
      return {
        ...state,
        userToken: null,
      };
    default:
      return state;
  }
}

function MainTabs({ onLogout }) {
  const screenOptions = ({ route }) => ({
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.textMuted,
    tabBarStyle: {
      backgroundColor: colors.surface,
      borderTopColor: colors.border,
      height: 72,
      paddingTop: 8,
      paddingBottom: 10,
    },
    tabBarLabelStyle: {
      fontSize: 12,
      fontWeight: '600',
    },
    tabBarIcon: ({ color, size }) => {
      if (route.name === 'DashboardTab') {
        return <Ionicons name="home-outline" size={size} color={color} />;
      }

      if (route.name === 'ContactsTab') {
        return <Ionicons name="people-outline" size={size} color={color} />;
      }

      if (route.name === 'HistoryTab') {
        return <Ionicons name="time-outline" size={size} color={color} />;
      }

      if (route.name === 'TriggersTab') {
        return (
          <MaterialCommunityIcons
            name="gesture-double-tap"
            size={size}
            color={color}
          />
        );
      }

      return <Ionicons name="settings-outline" size={size} color={color} />;
    },
  });

  return (
    <Tab.Navigator screenOptions={screenOptions}>
      <Tab.Screen
        name="DashboardTab"
        options={{ title: 'Home' }}
      >
        {({ navigation }) => (
          <DashboardScreen
            onNavigateToEmergency={() => navigation.navigate('EmergencyAlert')}
            onNavigateToSettings={() => navigation.navigate('SettingsTab')}
            onNavigateToContacts={() => navigation.navigate('ContactsTab')}
            onNavigateToTriggers={() => navigation.navigate('TriggersTab')}
            onNavigateToHistory={() => navigation.navigate('HistoryTab')}
            onLogout={onLogout}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="ContactsTab"
        options={{ title: 'Contacts' }}
      >
        {({ navigation }) => (
          <ContactsScreen
            showBackButton={false}
            onNavigateToAddContact={() => navigation.navigate('AddContact')}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="HistoryTab"
        options={{ title: 'Alerts' }}
      >
        {({ navigation }) => (
          <AlertHistoryScreen
            showBackButton={false}
            onSelectAlert={(alert) =>
              navigation.navigate('AlertDetails', {
                alertId: alert._id || alert.id,
                alert,
              })
            }
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="TriggersTab"
        options={{ title: 'Triggers' }}
      >
        {() => <TriggersScreen showBackButton={false} />}
      </Tab.Screen>

      <Tab.Screen
        name="SettingsTab"
        options={{ title: 'Settings' }}
      >
        {() => <SettingsScreen showBackButton={false} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const [showSplash, setShowSplash] = useState(true);

  // Removed manual timer, handled by SplashScreen component via onComplete callback


  useEffect(() => {
    const bootstrapAsync = async () => {
      const token = await getToken();
      dispatch({ type: 'RESTORE_TOKEN', token });
    };

    bootstrapAsync();
  }, []);

  const handleLogout = async () => {
    dispatch({ type: 'SIGN_OUT' });
    try {
      await clearSession();
    } catch (error) {
      console.log('Error during logout session clearing:', error);
    }
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          {showSplash ? (
            <Stack.Screen name="Splash">
              {() => <SplashScreen onComplete={() => setShowSplash(false)} />}
            </Stack.Screen>
          ) : !state.userToken ? (
            <>
              <Stack.Screen name="Login">
                {({ navigation }) => (
                  <LoginScreen
                    onNavigateToSignup={() => navigation.navigate('Signup')}
                    onLogin={(data) => {
                      dispatch({ type: 'SIGN_IN', token: data.token });
                    }}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen name="Welcome">
                {({ navigation }) => (
                  <WelcomeScreen
                    onGetStarted={() => navigation.navigate('Signup')}
                    onLogin={() => navigation.navigate('Login')}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen name="Signup">
                {({ navigation }) => (
                  <SignupScreen
                    onNavigateToLogin={() => navigation.navigate('Login')}
                    onSignup={(data) => {
                      dispatch({ type: 'SIGN_UP', token: data.token });
                    }}
                  />
                )}
              </Stack.Screen>
            </>
          ) : (
            <>
              <Stack.Screen name="MainTabs">
                {() => <MainTabs onLogout={handleLogout} />}
              </Stack.Screen>

              <Stack.Screen
                name="EmergencyAlert"
                component={EmergencyAlertScreen}
                options={{ presentation: 'modal' }}
              />
              <Stack.Screen
                name="AddContact"
                options={{ presentation: 'modal' }}
              >
                {({ navigation }) => (
                  <AddContactScreen
                    onGoBack={() => navigation.goBack()}
                    onContactAdded={() => navigation.goBack()}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen name="AlertSending" component={AlertSending} />
              <Stack.Screen name="AlertSuccess" component={AlertSuccess} />
              <Stack.Screen
                name="AlertDetails"
                component={AlertDetails}
                options={{ presentation: 'modal' }}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
