const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const QRCode = require('qrcode');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Import the database module
const { db, userOperations, verificationOperations } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use(express.static(path.join(__dirname, '/')));

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads', { recursive: true });
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// Generate RSA key pair for signing
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
        type: 'spki',
        format: 'pem'
    },
    privateKeyEncoding: {
        type: 'pkcs8',
        format: 'pem'
    }
});

console.log('RSA Keys Generated Successfully');

// Endpoint to get the public key
app.get('/public-key', (req, res) => {
    res.json({ publicKey: publicKey });
});

// AES-256-GCM Encryption Function
function encryptAES(data, key) {
    const algorithm = 'aes-256-gcm';
    const iv = crypto.randomBytes(12); // 96-bit IV for GCM
    const cipher = crypto.createCipheriv(algorithm, crypto.scryptSync(key, 'salt', 32), iv);

    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return {
        iv: iv.toString('hex'),
        encrypted: encrypted,
        authTag: authTag.toString('hex')
    };
}

// RSA Signing Function
function signData(data, privateKey) {
    const sign = crypto.createSign('SHA256');
    sign.update(data);
    sign.end();
    return sign.sign(privateKey, 'hex');
}

// Enrollment API - Store in database and generate QR
app.post('/enroll', upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'fingerprint', maxCount: 1 }
]), async (req, res) => {
    try {
        const { 
            fullName, 
            aadhaar, 
            dateOfBirth, 
            gender, 
            address, 
            phone, 
            email 
        } = req.body;

        // Validate required fields
        if (!fullName || !aadhaar || !dateOfBirth || !gender || !address || !phone) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Generate unique enrollment ID
        const enrollmentId = crypto.randomUUID();

        // Create compact data for QR code
        const qrData = {
            id: enrollmentId,
            n: fullName,
            a: aadhaar,
            d: dateOfBirth,
            g: gender,
            r: address,
            p: phone,
            e: email || '',
            t: Date.now()
        };

        // Encode QR data as base64
        const encodedQRData = Buffer.from(JSON.stringify(qrData)).toString('base64');

        // Generate QR code
        const qrCodeDataURL = await QRCode.toDataURL(encodedQRData, {
            errorCorrectionLevel: 'M',
            type: 'image/png',
            quality: 0.92,
            margin: 1,
            width: 256
        });

        // Store in database using the database module
        const photoFilename = req.files?.photo?.[0]?.filename || null;
        const fingerprintFilename = req.files?.fingerprint?.[0]?.filename || null;

        try {
            await userOperations.createUser({
                enrollment_id: enrollmentId,
                full_name: fullName,
                aadhaar: aadhaar,
                date_of_birth: dateOfBirth,
                gender: gender,
                address: address,
                phone: phone,
                email: email || null,
                photo_filename: photoFilename,
                fingerprint_filename: fingerprintFilename,
                qr_data: encodedQRData
            });

            res.json({
                success: true,
                message: 'Enrollment successful',
                enrollmentId: enrollmentId,
                qrCode: qrCodeDataURL,
                qrData: encodedQRData
            });
        } catch (dbError) {
            console.error('Database error:', dbError);
            return res.status(500).json({
                success: false,
                message: 'Failed to save to database'
            });
        }

    } catch (error) {
        console.error('Enrollment error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error: ' + error.message
        });
    }
});

// Verify QR Code and retrieve user data
app.post('/verify', async (req, res) => {
    try {
        const { qrData } = req.body;
        
        if (!qrData) {
            return res.status(400).json({
                success: false,
                message: 'QR data is required'
            });
        }

        // Decode QR data
        let decodedData;
        try {
            decodedData = JSON.parse(Buffer.from(qrData, 'base64').toString());
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: 'Invalid QR code format'
            });
        }

        // Look up user in database using the database module
        const user = await userOperations.getUserByEnrollmentId(decodedData.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Log verification using the database module
        await verificationOperations.logVerification({
            enrollment_id: decodedData.id,
            verification_type: 'qr_scan',
            verification_result: 'success'
        });

        res.json({
            success: true,
            message: 'Verification successful',
            user: {
                enrollmentId: user.enrollment_id,
                fullName: user.full_name,
                aadhaar: user.aadhaar,
                dateOfBirth: user.date_of_birth,
                gender: user.gender,
                address: user.address,
                phone: user.phone,
                email: user.email,
                photoFilename: user.photo_filename,
                fingerprintFilename: user.fingerprint_filename,
                createdAt: user.created_at
            }
        });

    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Get user by enrollment ID
app.get('/user/:enrollmentId', (req, res) => {
    const { enrollmentId } = req.params;
    
    db.get(
        'SELECT * FROM users WHERE enrollment_id = ?',
        [enrollmentId],
        (err, row) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (!row) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            res.json({
                success: true,
                user: {
                    enrollmentId: row.enrollment_id,
                    fullName: row.full_name,
                    aadhaar: row.aadhaar,
                    dateOfBirth: row.date_of_birth,
                    gender: row.gender,
                    address: row.address,
                    phone: row.phone,
                    email: row.email,
                    createdAt: row.created_at
                }
            });
        }
    );
});

// Get all users (for admin purposes)
app.get('/users', (req, res) => {
    db.all(
        'SELECT enrollment_id, full_name, aadhaar, date_of_birth, gender, phone, email, created_at FROM users ORDER BY created_at DESC',
        (err, rows) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            res.json({
                success: true,
                users: rows
            });
        }
    );
});

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Saarthi KYC Backend is running',
        database: 'Connected',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Saarthi KYC Backend Server running on port ${PORT}`);
    console.log(`📱 Health check: http://localhost:${PORT}/health`);
    console.log(`🔑 Public key: http://localhost:${PORT}/public-key`);
    console.log(`📝 Enrollment API: POST http://localhost:${PORT}/enroll`);
});
