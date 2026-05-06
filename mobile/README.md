# SecureShake - Mobile Safety Application

A beautiful, production-ready React Native mobile safety application built with Expo.

## Features

✅ **Beautiful UI** - Designed with orange (#ff6b35) and purple (#6b3ba1) accent colors  
✅ **Authentication** - Secure login/signup with form validation  
✅ **Emergency Alert** - 3-second countdown with modal presentation  
✅ **Dashboard** - Overview of contacts, triggers, and quick access to emergency  
✅ **Responsive Design** - Works on iOS and Android devices  

## Project Structure

```
secureshake/
├── src/
│   ├── screens/              # All app screens
│   │   ├── SplashScreen.js   # Auto-navigating splash
│   │   ├── LoginScreen.js    # Beautiful login form
│   │   ├── SignupScreen.js   # Complete signup flow
│   │   ├── DashboardScreen.js # Main app dashboard
│   │   └── EmergencyAlertScreen.js # Emergency trigger
│   │
│   ├── context/
│   │   └── AuthContext.js    # Authentication state
│   │
│   ├── styles/
│   │   └── theme.js          # Design system (colors, typography, spacing)
│   │
│   └── utils/                # Utility functions
│
├── App.js                    # Main navigation setup
├── package.json              # Dependencies
└── README.md                 # This file
```

## Design System

Consistent design with:

- **Colors**: Orange primary (#ff6b35), Purple success (#6b3ba1), Dark backgrounds
- **Typography**: Large, clear fonts with proper hierarchy
- **Spacing**: 4px, 8px, 12px, 16px, 24px, 32px, 48px units
- **Shadows**: Subtle elevation for depth
- **Border Radius**: 8px-16px for modern appearance

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`

### Installation & Running

```bash
# Navigate to the app
cd secureshake

# Install dependencies
npm install

# Start development server
npm start
```

Then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app

## Current Screens (5 Complete)

### 1. Splash Screen
Auto-navigates after 2 seconds with loading indicator

### 2. Login Screen
- Email/password validation
- Error messages
- Social login buttons (UI ready)
- Signup link

### 3. Signup Screen
- Name, email, phone, password fields
- Password confirmation
- Comprehensive validation
- Login link

### 4. Dashboard Screen
- Welcome header with settings icon
- Emergency Alert card (prominent orange)
- Stats: Trusted Contacts & Active Triggers
- How SecureShake Works guide
- Logout button

### 5. Emergency Alert Screen
- Large bell icon
- 3-second countdown timer
- Information box with bullet points
- Cancel button with confirmation

## To Complete

1. **Settings Screen** - Profile, notifications, privacy
2. **Contacts Management** - Add, edit, delete contacts
3. **Trigger Configuration** - Shake/tap pattern setup
4. **Alert History** - View past alerts
5. **API Integration** - Connect backend endpoints
6. **Native Features** - Sensors, location, audio

## API Integration Points

Update these files to connect backend:

- `src/context/AuthContext.js` - Login/signup calls
- `src/screens/EmergencyAlertScreen.js` - Alert trigger
- `src/screens/DashboardScreen.js` - Load dashboard data

Backend API: `http://localhost:5000`

## Customization

All design tokens in `src/styles/theme.js`:

```javascript
colors      // Primary, secondary, neutrals, functional
typography  // Sizes, weights, line heights
spacing     // Consistent spacing scale
borderRadius // Corner rounding
shadows     // Elevation levels
```

Change any color globally by editing theme.js once.

## Build for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

## Technologies

- **React Native** - Cross-platform framework
- **Expo** - Development & deployment
- **React Navigation** - Routing (Stack Navigator)
- **expo-secure-store** - Secure token storage
- **expo-sensors** - Shake detection
- **expo-location** - GPS services
- **expo-av** - Audio recording
- **Axios** - HTTP client

## Commands

```bash
npm start          # Start dev server
npm run ios        # iOS simulator
npm run android    # Android emulator
npm run web        # Web browser
npm run lint       # Check code style
```

## Notes

- All screens use consistent design system
- Form validation on every input
- Beautiful error messages
- Smooth animations and transitions
- Secure token storage ready
- Ready for backend integration

## Next Steps

1. Complete remaining screens using same patterns
2. Connect to backend API
3. Implement native gesture detection
4. Add location and audio recording
5. Build and deploy to app stores
