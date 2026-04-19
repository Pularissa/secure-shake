const axios = require('axios');

const reverseGeocode = async (lat, lng) => {
  try {
    const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
    
    if (!googleMapsApiKey) {
      console.warn('[v0] Google Maps API key not configured');
      return {
        address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      };
    }

    console.log(`[v0] Reverse geocoding location: ${lat}, ${lng}`);
    
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json`,
      {
        params: {
          latlng: `${lat},${lng}`,
          key: googleMapsApiKey
        }
      }
    );

    if (response.data.results && response.data.results.length > 0) {
      const address = response.data.results[0].formatted_address;
      console.log(`[v0] Address resolved: ${address}`);
      return { address };
    }

    return {
      address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return {
      address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    };
  }
};

module.exports = {
  reverseGeocode
};
