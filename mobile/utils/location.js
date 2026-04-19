import * as Location from 'expo-location';

export const requestLocationPermission = async () => {
  try {
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    
    if (foregroundStatus !== 'granted') {
      console.log('[v0] Foreground location permission denied');
      return false;
    }

    // Request background location permission for emergency alerts
    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    
    if (backgroundStatus !== 'granted') {
      console.log('[v0] Background location permission denied - alert will only work when app is in foreground');
    }

    return true;
  } catch (error) {
    console.error('[v0] Location permission error:', error);
    return false;
  }
};

export const getCurrentLocation = async () => {
  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High
    });
    
    const { latitude, longitude } = location.coords;
    console.log(`[v0] Location obtained: ${latitude}, ${longitude}`);
    
    return {
      lat: latitude,
      lng: longitude
    };
  } catch (error) {
    console.error('[v0] Error getting location:', error);
    throw error;
  }
};

export const startLocationTracking = (callback) => {
  return Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: 5000, // Update every 5 seconds
      distanceInterval: 10 // Or every 10 meters
    },
    (location) => {
      const { latitude, longitude } = location.coords;
      callback({ lat: latitude, lng: longitude });
    }
  );
};
