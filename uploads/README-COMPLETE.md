# 🎯 Saarthi Card - Complete KYC QR System

A comprehensive KYC (Know Your Customer) system that generates QR codes from form data, stores information in a database, and provides universal QR scanning across all systems.

## ✨ Features

- **📝 Form-Based Enrollment**: Complete KYC form with validation
- **🔗 Database Storage**: SQLite database for persistent data storage
- **📱 Universal QR Generation**: Works on all systems and browsers
- **📷 Cross-Platform QR Scanning**: Camera-based scanning with multiple fallbacks
- **🔄 Offline Support**: Works even without backend connection
- **📊 Verification System**: Real-time QR verification with database lookup
- **🎯 Demo Mode**: Pre-generated QR codes for testing

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install express multer cors qrcode sqlite3
```

### 2. Start the Server
```bash
node server.js
```

### 3. Open the Application
- **Main App**: Open `index.html` in your browser
- **Compatibility Test**: Open `compatibility-test.html` to test your system
- **React App**: Run `npm start` for the React version

## 📋 How It Works

### 1. **Form Submission & QR Generation**
- Fill out the complete KYC form
- Click "Generate QR Code"
- System stores data in SQLite database
- Generates QR code with unique enrollment ID
- QR code contains base64-encoded user data

### 2. **QR Code Scanning**
- **Camera Scanner**: Uses device camera to scan QR codes
- **Manual Input**: Paste QR data directly
- **Multiple Libraries**: Falls back between different QR scanning methods
- **Cross-Platform**: Works on desktop, mobile, and tablets

### 3. **Data Verification**
- Scans QR code to extract enrollment ID
- Looks up user data in database
- Displays complete KYC information
- Logs verification attempts

## 🛠️ System Architecture

### Backend (server.js)
- **Express.js** server on port 5000
- **SQLite** database for data persistence
- **Multer** for file uploads
- **QRCode** library for QR generation

### Frontend (index.html)
- **Universal QR Scanner** with multiple fallbacks
- **Form validation** and submission
- **Real-time verification** system
- **Demo mode** with sample QR codes

### Database Schema
```sql
-- Users table
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enrollment_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    aadhaar TEXT NOT NULL,
    date_of_birth TEXT NOT NULL,
    gender TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    photo_filename TEXT,
    fingerprint_filename TEXT,
    qr_data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Verification logs
CREATE TABLE verification_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    enrollment_id TEXT NOT NULL,
    verification_type TEXT NOT NULL,
    verification_result TEXT NOT NULL,
    verified_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🔧 API Endpoints

### POST `/enroll`
Enroll new user and generate QR code
```javascript
// Request
{
  "fullName": "John Doe",
  "aadhaar": "123456789012",
  "dateOfBirth": "1990-01-15",
  "gender": "male",
  "address": "123 Main St",
  "phone": "9876543210",
  "email": "john@example.com"
}

// Response
{
  "success": true,
  "enrollmentId": "uuid-here",
  "qrCode": "data:image/png;base64...",
  "qrData": "base64-encoded-data"
}
```

### POST `/verify`
Verify QR code and retrieve user data
```javascript
// Request
{
  "qrData": "base64-encoded-qr-data"
}

// Response
{
  "success": true,
  "user": {
    "enrollmentId": "uuid-here",
    "fullName": "John Doe",
    "aadhaar": "123456789012",
    // ... other fields
  }
}
```

### GET `/users`
Get all enrolled users (admin endpoint)

### GET `/user/:enrollmentId`
Get specific user by enrollment ID

## 📱 Cross-Platform Compatibility

### QR Generation
- ✅ **Desktop**: Chrome, Firefox, Safari, Edge
- ✅ **Mobile**: Android Chrome, iOS Safari
- ✅ **Tablets**: iPad, Android tablets
- ✅ **Offline**: Works without internet connection

### QR Scanning
- ✅ **Camera Access**: Modern browsers with camera support
- ✅ **Multiple Libraries**: QrScanner, jsQR fallbacks
- ✅ **Manual Input**: Text-based QR data entry
- ✅ **Error Handling**: Graceful degradation

## 🎯 Demo Mode

The system includes a demo mode with pre-generated QR codes:

1. **John Doe** - Sample user 1
2. **Jane Smith** - Sample user 2  
3. **Raj Kumar** - Sample user 3

Click "Test This QR" to automatically scan and verify the demo QR codes.

## 🔍 Testing

### System Test
```bash
node test-system.js
```

### Compatibility Test
Open `compatibility-test.html` to check:
- Browser compatibility
- Camera access
- QR generation capabilities
- System recommendations

## 📊 QR Code Format

QR codes contain base64-encoded JSON data:
```json
{
  "id": "enrollment-uuid",
  "n": "Full Name",
  "a": "Aadhaar Number",
  "d": "Date of Birth",
  "g": "Gender",
  "r": "Address",
  "p": "Phone",
  "e": "Email",
  "t": "Timestamp"
}
```

## 🛡️ Security Features

- **Unique Enrollment IDs**: UUID-based identification
- **Data Validation**: Server-side validation
- **Verification Logging**: Track all verification attempts
- **Error Handling**: Graceful error management
- **Input Sanitization**: Prevent injection attacks

## 🚨 Troubleshooting

### Common Issues

1. **Camera Not Working**
   - Check browser permissions
   - Ensure HTTPS connection
   - Try manual QR input

2. **Database Errors**
   - Check file permissions
   - Ensure SQLite3 is installed
   - Verify database file creation

3. **QR Generation Fails**
   - Check internet connection for CDN libraries
   - Verify form data is complete
   - Try offline mode

### Browser Support
- **Chrome**: Full support
- **Firefox**: Full support
- **Safari**: Full support
- **Edge**: Full support
- **Mobile**: iOS Safari, Android Chrome

## 📈 Performance

- **QR Generation**: < 1 second
- **Database Queries**: < 100ms
- **Camera Scanning**: Real-time
- **File Uploads**: Supports up to 5MB

## 🔮 Future Enhancements

- [ ] Biometric verification
- [ ] Blockchain integration
- [ ] Multi-language support
- [ ] Advanced analytics
- [ ] Mobile app version

## 📞 Support

For issues or questions:
1. Check the compatibility test page
2. Review browser console for errors
3. Test with demo QR codes first
4. Verify server is running on port 5000

---

**🎉 Ready to use!** Fill the form, generate QR codes, and scan them across all systems!

