import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#f9f9f9' }
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: 'Dashboard', headerShown: false }}
      />
      <Stack.Screen
        name="emergency"
        options={{
          title: 'Emergency Alert',
          headerShown: false,
          presentation: 'modal'
        }}
      />
      <Stack.Screen
        name="alert-sending"
        options={{
          title: 'Sending Alert',
          headerShown: false,
          presentation: 'modal'
        }}
      />
      <Stack.Screen
        name="alert-success"
        options={{
          title: 'Alert Sent',
          headerShown: false,
          presentation: 'modal'
        }}
      />
      <Stack.Screen
        name="alert-history"
        options={{ title: 'Alert History', headerShown: false }}
      />
      <Stack.Screen
        name="alert-details"
        options={{ title: 'Alert Details', headerShown: false }}
      />
      <Stack.Screen
        name="settings"
        options={{ title: 'Settings', headerShown: false }}
      />
      <Stack.Screen
        name="contacts"
        options={{ title: 'Contacts', headerShown: false }}
      />
      <Stack.Screen
        name="add-contact"
        options={{ title: 'Add Contact', headerShown: false }}
      />
      <Stack.Screen
        name="triggers"
        options={{ title: 'Triggers', headerShown: false }}
      />
    </Stack>
  );
}
