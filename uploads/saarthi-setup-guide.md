# 🚀 Saarthi Card - Quick Setup Guide

## What You've Built

A complete **Unified KYC Smart Identity System** with:

### 🏗️ Architecture
- **Backend**: Node.js + Express server with AES-256-GCM encryption & RSA signing
- **Frontend**: React.js enrollment application with modern UI
- **Reader**: Web-based QR scanner with camera support & voice guidance

## 📦 Installation Steps

### 1. Backend Setup (Port 5000)
```bash
cd saarthi-card-kyc/backend
npm install
npm start
```
**✅ Server running at**: http://localhost:5000

### 2. Frontend Setup (Port 3000)
```bash
cd saarthi-card-kyc/frontend-enroll
npm install
npm start
```
**✅ App running at**: http://localhost:3000

### 3. Reader Setup
```bash
cd saarthi-card-kyc/reader
# Open index.html in browser OR
python -m http.server 8080
# Then visit http://localhost:8080
```

## 🎯 Demo Script

### Phase 1: Enrollment
1. **Open** http://localhost:3000 (React Frontend)
2. **Fill form** with sample data:
   - Name: "Rajesh Kumar"
   - Aadhaar: "123456789012"
   - PAN: "ABCDE1234F"
   - Voter ID: "ABC1234567"
   - Upload any image as photo
   - Upload any file as fingerprint
3. **Click "Submit Enrollment"**
4. **Save/Screenshot** the generated QR code

### Phase 2: Verification
1. **Open** reader/index.html in browser
2. **Option A**: Click "Start Camera" → Scan QR code
3. **Option B**: Paste QR data in text area → Click "Verify"
4. **View** decrypted user information
5. **Click** "Simulate Fingerprint Scan"
6. **Toggle** language (English ↔ Hindi)
7. **Listen** to voice guidance

## 🔑 Key Features Demonstrated

### Security
- ✅ **AES-256-GCM** encryption of sensitive data
- ✅ **RSA-2048** digital signatures for integrity
- ✅ **Offline decryption** without server dependency
- ✅ **Secure file handling** with unique filenames

### User Experience
- ✅ **Modern React UI** with responsive design
- ✅ **Camera-based QR scanning** with visual feedback
- ✅ **Manual QR input** fallback option
- ✅ **Real-time form validation**
- ✅ **Loading states and error handling**

### Innovation
- ✅ **Multi-language support** (Hindi/English)
- ✅ **Voice guidance** using Web Speech API
- ✅ **Biometric simulation** (fingerprint matching)
- ✅ **Progressive Web App** capabilities

## 🐛 Troubleshooting

### Backend Issues
```bash
# If port 5000 is busy
PORT=5001 npm start

# If uploads directory missing
mkdir uploads
```

### Frontend Issues
```bash
# If React doesn't start
rm -rf node_modules package-lock.json
npm install
npm start
```

### Camera Issues
- **Chrome**: Allow camera permissions
- **HTTPS**: Required for camera in production
- **Fallback**: Use manual QR input option

### Voice Issues
- **Browser support**: Chrome/Edge recommended
- **Language**: Auto-detects Hindi/English
- **Volume**: Ensure system audio is enabled

## 📋 Hackathon Presentation Points

### Technical Excellence
- **Full-stack implementation** with 3 components
- **Modern tech stack** (React, Express, Web APIs)
- **Security-first approach** with encryption
- **Production-ready** code structure

### Innovation
- **Unified KYC solution** for India's digital identity
- **Offline verification** capability
- **Multi-language accessibility**
- **Voice-guided experience**

### Real-world Impact
- **Reduces KYC redundancy** across financial services
- **Improves user experience** with single enrollment
- **Enhances security** with cryptographic protection
- **Supports digital inclusion** with voice guidance

## 🎯 Demo Tips

1. **Start with the problem**: Multiple KYC processes in India
2. **Show enrollment flow**: Clean, intuitive form
3. **Demonstrate QR generation**: Real-time encryption
4. **Display reader capabilities**: Camera + manual input
5. **Highlight security**: Mention AES + RSA encryption
6. **Show accessibility**: Hindi voice guidance
7. **Emphasize offline**: No server needed for verification

## 📊 Technical Specifications

### Encryption
- **Algorithm**: AES-256-GCM with random IV
- **Signature**: RSA-2048 with SHA-256
- **QR Format**: JSON with encrypted payload

### Performance
- **File size limit**: 5MB per upload
- **QR generation**: <1 second
- **Decryption**: Instant offline processing

### Browser Support
- **Chrome**: Full support (recommended)  
- **Firefox**: Full support
- **Safari**: Limited camera support
- **Edge**: Full support

## 🏆 Success Metrics

After demo, judges should see:
- ✅ Complete working system (enrollment → verification)
- ✅ Real encryption/decryption in action
- ✅ Camera-based QR scanning
- ✅ Multi-language voice feedback  
- ✅ Professional UI/UX design
- ✅ Production-ready code quality

---

**Ready to impress! Your Saarthi Card system demonstrates enterprise-level KYC innovation with modern web technologies.**