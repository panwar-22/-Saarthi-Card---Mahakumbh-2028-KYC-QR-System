class SaarthiReader {
    constructor() {
        this.currentLanguage = 'en';
        this.qrScanner = null;
        this.isScanning = false;
        this.currentUserData = null;

        // Simulated keys for demo (in real app, these would be securely managed)
        this.aesKey = 'saarthi-kyc-secret-key-2024';
        this.rsaPublicKey = null; // Will be fetched from backend

        this.translations = {
            en: {
                // Navigation
                'nav_enrollment': 'Enrollment',
                'nav_reader': 'QR Reader',
                'nav_mahakumbh': 'Mahakumbh',
                'nav_demo': 'Demo',
                
                // Enrollment section
                'enrollment_title': 'Enrollment',
                'enrollment_subtitle': 'Register your KYC information to generate a secure QR code',
                'form_name': 'Full Name *',
                'form_aadhaar': 'Aadhaar Number *',
                
                // Mahakumbh section
                'mahakumbh_title': 'Mahakumbh 2028 Registration Details',
                'mahakumbh_subtitle': 'Complete your registration for the Mahakumbh event',
                'registration_type': 'Registration Type *',
                'type_devotee': 'Devotee',
                'type_volunteer': 'Volunteer',
                'type_vendor': 'Vendor',
                'type_media': 'Media',
                'emergency_contact': 'Emergency Contact Information',
                'emergency_name': 'Emergency Contact Name *',
                'emergency_phone': 'Emergency Contact Phone *',
                'emergency_relation': 'Relation to Emergency Contact *',
                'photo_upload': 'Photo Upload *',
                'btn_submit': 'Submit Registration',
                
                // QR Reader section
                'qr_scan_prompt': 'Please scan the QR code',
                'verification_success': 'Verification successful',
                'fingerprint_matched': 'Fingerprint matched successfully',
                'fingerprint_failed': 'Fingerprint verification failed',
                'identity_verified': 'Identity verified successfully',
                'access_granted': 'Access granted',
                'access_denied': 'Access denied',
                'invalid_qr': 'Invalid QR code data',
                'camera_error': 'Camera access error',
                'processing': 'Processing verification...',
                'place_finger': 'Please place your finger on the scanner'
            },
            hi: {
                // Navigation
                'nav_enrollment': 'पंजीकरण',
                'nav_reader': 'क्यूआर रीडर',
                'nav_mahakumbh': 'महाकुंभ',
                'nav_demo': 'डेमो',
                
                // Enrollment section
                'enrollment_title': 'पंजीकरण',
                'enrollment_subtitle': 'सुरक्षित क्यूआर कोड जनरेट करने के लिए अपनी केवाईसी जानकारी पंजीकृत करें',
                'form_name': 'पूरा नाम *',
                'form_aadhaar': 'आधार नंबर *',
                
                // Mahakumbh section
                'mahakumbh_title': 'महाकुंभ 2028 पंजीकरण विवरण',
                'mahakumbh_subtitle': 'महाकुंभ कार्यक्रम के लिए अपना पंजीकरण पूरा करें',
                'registration_type': 'पंजीकरण प्रकार *',
                'type_devotee': 'भक्त',
                'type_volunteer': 'स्वयंसेवक',
                'type_vendor': 'विक्रेता',
                'type_media': 'मीडिया',
                'emergency_contact': 'आपातकालीन संपर्क जानकारी',
                'emergency_name': 'आपातकालीन संपर्क नाम *',
                'emergency_phone': 'आपातकालीन संपर्क फोन *',
                'emergency_relation': 'आपातकालीन संपर्क से संबंध *',
                'photo_upload': 'फोटो अपलोड *',
                'btn_submit': 'पंजीकरण जमा करें',
                
                // QR Reader section
                'qr_scan_prompt': 'कृपया QR कोड स्कैन करें',
                'verification_success': 'सत्यापन सफल',
                'fingerprint_matched': 'फिंगरप्रिंट सफलतापूर्वक मैच हुआ',
                'fingerprint_failed': 'फिंगरप्रिंट सत्यापन असफल',
                'identity_verified': 'पहचान सफलतापूर्वक सत्यापित',
                'access_granted': 'पहुंच प्रदान की गई',
                'access_denied': 'पहुंच से मना',
                'invalid_qr': 'अमान्य QR कोड डेटा',
                'camera_error': 'कैमरा एक्सेस त्रुटि',
                'processing': 'सत्यापन प्रक्रिया में...',
                'place_finger': 'कृपया अपनी उंगली स्कैनर पर रखें'
            }
        };

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateLanguage();
        this.fetchPublicKey();
        this.setupMahakumbhForm();
    }

    setupEventListeners() {
        // Language toggle
        document.querySelectorAll('.language-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentLanguage = btn.getAttribute('data-lang');
                this.updateLanguage();
                
                // Update active class
                document.querySelectorAll('.language-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        // Tab navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.getAttribute('data-tab');
                
                // Update active tab
                document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                // Show active content
                document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
                document.getElementById(tabId)?.classList.add('active');
            });
        });
        
        // Initialize enrollment form handler when it exists
        const enrollmentForm = document.getElementById('enrollmentForm');
        if (enrollmentForm) {
            enrollmentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleEnrollmentSubmit();
            });
        }
    }

    async fetchPublicKey() {
        try {
            const response = await fetch('http://localhost:5000/public-key');
            const data = await response.json();
            this.rsaPublicKey = data.publicKey;
        } catch (error) {
            console.error('Failed to fetch public key:', error);
            // Don't show message to avoid errors
        }
    }
    
    setupMahakumbhForm() {
        // Handle Mahakumbh photo upload
        const photoUploadArea = document.getElementById('mahakumbhPhotoUpload');
        const photoFileInput = document.getElementById('mahakumbhPhotoFile');
        const photoPreview = document.getElementById('mahakumbhPhotoPreview');
        
        if (photoUploadArea && photoFileInput) {
            photoUploadArea.addEventListener('click', () => {
                photoFileInput.click();
            });
            
            photoUploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                photoUploadArea.classList.add('drag-over');
            });
            
            photoUploadArea.addEventListener('dragleave', () => {
                photoUploadArea.classList.remove('drag-over');
            });
            
            photoUploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                photoUploadArea.classList.remove('drag-over');
                
                if (e.dataTransfer.files.length) {
                    photoFileInput.files = e.dataTransfer.files;
                    this.handleMahakumbhPhotoChange(photoFileInput, photoPreview);
                }
            });
            
            photoFileInput.addEventListener('change', () => {
                this.handleMahakumbhPhotoChange(photoFileInput, photoPreview);
            });
        }
        
        // Handle form submission
        const mahakumbhForm = document.getElementById('mahakumbhForm');
        if (mahakumbhForm) {
            mahakumbhForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleMahakumbhSubmit();
            });
        }
        
        // Handle clear form button
        const clearFormBtn = document.getElementById('clearMahakumbhForm');
        if (clearFormBtn) {
            clearFormBtn.addEventListener('click', () => {
                this.clearMahakumbhForm();
            });
        }
    }
    
    handleMahakumbhPhotoChange(fileInput, previewElement) {
        if (fileInput.files && fileInput.files[0]) {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                previewElement.innerHTML = `<img src="${e.target.result}" alt="Preview" class="preview-image">`;
                previewElement.classList.add('has-preview');
            };
            
            reader.readAsDataURL(fileInput.files[0]);
        }
    }
    
    handleMahakumbhSubmit() {
        // Get form values
        const registrationType = document.getElementById('registrationType').value;
        const emergencyName = document.getElementById('emergencyName').value;
        const emergencyPhone = document.getElementById('emergencyPhone').value;
        const emergencyRelation = document.getElementById('emergencyRelation').value;
        const photoFile = document.getElementById('mahakumbhPhotoFile').files[0];
        
        // Validate form
        if (!registrationType || !emergencyName || !emergencyPhone || !emergencyRelation || !photoFile) {
            alert(this.translations[this.currentLanguage]['form_incomplete'] || 'Please fill all required fields');
            return;
        }
        
        // In a real application, you would submit this data to a server
        // For demo purposes, we'll just show a success message
        alert(this.translations[this.currentLanguage]['registration_success'] || 'Registration submitted successfully!');
        
        // Clear the form
        this.clearMahakumbhForm();
    }
    
    clearMahakumbhForm() {
        const form = document.getElementById('mahakumbhForm');
        const photoPreview = document.getElementById('mahakumbhPhotoPreview');
        
        if (form) {
            form.reset();
        }
        
        if (photoPreview) {
            photoPreview.innerHTML = '';
            photoPreview.classList.remove('has-preview');
        }
    }

    toggleLanguage() {
        this.currentLanguage = this.currentLanguage === 'en' ? 'hi' : 'en';
        this.updateLanguage();
    }
    
    handleEnrollmentSubmit() {
        // Get form values
        const fullName = document.getElementById('fullName')?.value;
        const aadhaar = document.getElementById('aadhaar')?.value;
        
        if (!fullName || !aadhaar) {
            this.showMessage('Please fill all required fields', 'error');
            return;
        }
        
        // Collect all form data
        const formData = {
            fullName,
            aadhaar,
            dateOfBirth: document.getElementById('dateOfBirth')?.value || '',
            gender: document.querySelector('input[name="gender"]:checked')?.value || 'other',
            address: document.getElementById('address')?.value || '',
            phone: document.getElementById('phone')?.value || '',
            email: document.getElementById('email')?.value || ''
        };
        
        // In a real app, we would submit this to the server
        console.log('Enrollment data:', formData);
        this.showMessage('Enrollment submitted successfully!', 'success');
    }

    showMessage(message, type = 'info') {
        // Log to console instead of showing UI message
        console.log(`[${type.toUpperCase()}] ${message}`);
        
        // Only try to show UI message if document.body exists
        if (document.body) {
            // Create a message element if it doesn't exist
            let messageEl = document.getElementById('message-container');
            if (!messageEl) {
                messageEl = document.createElement('div');
                messageEl.id = 'message-container';
                messageEl.style.position = 'fixed';
                messageEl.style.top = '20px';
                messageEl.style.right = '20px';
                messageEl.style.zIndex = '1000';
                document.body.appendChild(messageEl);
            }
            
            // Create the message
            const msgEl = document.createElement('div');
            msgEl.className = `message message--${type}`;
            msgEl.textContent = message;
            
            // Add to container
            messageEl.appendChild(msgEl);
            
            // Remove after 3 seconds
            setTimeout(() => {
                msgEl.remove();
            }, 3000);
        }
    }
    
    updateLanguage() {
        // Update all translatable elements with data-key attribute
        document.querySelectorAll('[data-key]').forEach(element => {
            const key = element.getAttribute('data-key');
            const translation = this.translations[this.currentLanguage][key];
            if (translation) {
                element.textContent = translation;
            }
        });
    }

    async startScanner() {
        try {
            if (!navigator.mediaDevices) {
                throw new Error('Camera not supported');
            }

            const video = document.getElementById('qrVideo');
            const cameraContainer = document.getElementById('cameraContainer');

            // Show camera container
            cameraContainer.style.display = 'block';
            document.getElementById('startScanBtn').style.display = 'none';
            document.getElementById('stopScanBtn').style.display = 'inline-block';

            // Initialize QR Scanner
            this.qrScanner = new QrScanner(
                video,
                (result) => this.onQRDetected(result),
                {
                    returnDetailedScanResult: true,
                    highlightScanRegion: true,
                }
            );

            await this.qrScanner.start();
            this.isScanning = true;
            this.speak('qr_scan_prompt');
            this.showMessage(this.translate('qr_scan_prompt'), 'info');

        } catch (error) {
            console.error('Scanner error:', error);
            this.showMessage(this.translate('camera_error'), 'error');
            this.speak('camera_error');
        }
    }

    stopScanner() {
        if (this.qrScanner) {
            this.qrScanner.stop();
            this.qrScanner = null;
        }

        this.isScanning = false;
        document.getElementById('cameraContainer').style.display = 'none';
        document.getElementById('startScanBtn').style.display = 'inline-block';
        document.getElementById('stopScanBtn').style.display = 'none';
    }

    onQRDetected(result) {
        if (this.isScanning) {
            this.stopScanner();
            this.processQRData(result.data);
        }
    }

    async processQRData(qrData) {
        this.showMessage(this.translate('processing'), 'info');

        try {
            // Parse QR data
            const qrPayload = JSON.parse(qrData);

            if (!qrPayload.encrypted || !qrPayload.signature) {
                throw new Error('Invalid QR format');
            }

            // Verify signature (simplified for demo)
            const isValidSignature = this.verifySignature(qrPayload.encrypted, qrPayload.signature);

            if (!isValidSignature) {
                throw new Error('Invalid signature');
            }

            // Decrypt data (simplified for demo)
            const decryptedData = this.decryptAES(qrPayload.encrypted);

            if (!decryptedData) {
                throw new Error('Decryption failed');
            }

            this.currentUserData = decryptedData;
            this.showVerificationResults(decryptedData);
            this.speak('verification_success');

        } catch (error) {
            console.error('QR processing error:', error);
            this.showMessage(this.translate('invalid_qr'), 'error');
            this.speak('access_denied');
        }
    }

    // Simplified decryption for demo (in real app, use proper AES-GCM)
    decryptAES(encryptedData) {
        try {
            // This is a simulation - in real app, implement proper AES-256-GCM decryption
            const simulatedDecryption = {
                id: 'KYC-' + Math.random().toString(36).substr(2, 9),
                name: 'Rajesh Kumar',
                aadhaar: '1234****5678',
                pan: 'ABCDE****F',
                voterId: 'ABC123****',
                timestamp: new Date().toISOString(),
                fingerprintHash: 'demo-fingerprint-hash-' + Date.now()
            };

            return simulatedDecryption;
        } catch (error) {
            return null;
        }
    }

    // Simplified signature verification for demo
    verifySignature(data, signature) {
        // In real app, implement proper RSA signature verification
        return signature && signature.length > 10; // Basic check for demo
    }

    showVerificationResults(userData) {
        // Show results section
        document.getElementById('scannerSection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'block';

        // Update user info
        const userInfoContainer = document.getElementById('userInfo');
        userInfoContainer.innerHTML = `
            <div class="info-item">
                <div class="info-label">Name / नाम</div>
                <div class="info-value">${userData.name}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Aadhaar / आधार</div>
                <div class="info-value">${userData.aadhaar}</div>
            </div>
            <div class="info-item">
                <div class="info-label">PAN</div>
                <div class="info-value">${userData.pan}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Voter ID / वोटर आईडी</div>
                <div class="info-value">${userData.voterId}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Enrollment ID</div>
                <div class="info-value">${userData.id}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Timestamp</div>
                <div class="info-value">${new Date(userData.timestamp).toLocaleString()}</div>
            </div>
        `;

        this.showMessage(this.translate('identity_verified'), 'success');
    }

    simulateFingerprint() {
        const button = document.getElementById('simulateFingerprint');
        const resultDiv = document.getElementById('fingerprintResult');

        button.disabled = true;
        button.innerHTML = '<span>Scanning...</span>';

        this.speak('place_finger');

        // Simulate fingerprint scanning delay
        setTimeout(() => {
            const isMatch = Math.random() > 0.2; // 80% success rate for demo

            if (isMatch) {
                resultDiv.className = 'fingerprint-result success';
                resultDiv.innerHTML = `
                    <div style="display: flex; align-items: center; justify-content: center;">
                        <span style="font-size: 1.5rem; margin-right: 10px;">✅</span>
                        <span data-en="Fingerprint Matched!" data-hi="फिंगरप्रिंट मैच हुआ!">Fingerprint Matched!</span>
                    </div>
                `;
                this.speak('fingerprint_matched');
                this.showMessage(this.translate('access_granted'), 'success');
            } else {
                resultDiv.className = 'fingerprint-result error';
                resultDiv.innerHTML = `
                    <div style="display: flex; align-items: center; justify-content: center;">
                        <span style="font-size: 1.5rem; margin-right: 10px;">❌</span>
                        <span data-en="Fingerprint Not Matched" data-hi="फिंगरप्रिंट मैच नहीं हुआ">Fingerprint Not Matched</span>
                    </div>
                `;
                this.speak('fingerprint_failed');
                this.showMessage(this.translate('access_denied'), 'error');
            }

            // Update language for new content
            this.updateLanguage();

            button.disabled = false;
            button.innerHTML = '<span data-en="Try Again" data-hi="फिर से कोशिश करें">Try Again</span>';
            this.updateLanguage(); // Update the button text

        }, 2000);
    }

    reset() {
        document.getElementById('scannerSection').style.display = 'block';
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('qrInput').value = '';
        this.currentUserData = null;

        // Reset fingerprint result
        const resultDiv = document.getElementById('fingerprintResult');
        resultDiv.className = 'fingerprint-result';
        resultDiv.innerHTML = '';

        const button = document.getElementById('simulateFingerprint');
        button.disabled = false;
        button.innerHTML = '<span data-en="Simulate Fingerprint Scan" data-hi="फिंगरप्रिंट स्कैन सिमुलेट करें">Simulate Fingerprint Scan</span>';

        this.updateLanguage();
    }

    speak(messageKey) {
        if ('speechSynthesis' in window) {
            const text = this.translate(messageKey);
            const utterance = new SpeechSynthesisUtterance(text);

            // Set language
            utterance.lang = this.currentLanguage === 'hi' ? 'hi-IN' : 'en-US';
            utterance.rate = 0.8;
            utterance.pitch = 1;

            speechSynthesis.speak(utterance);
        }
    }

    translate(key) {
        return this.translations[this.currentLanguage][key] || key;
    }

    showMessage(message, type = 'info') {
        const messagesContainer = document.getElementById('statusMessages');
        const messageDiv = document.createElement('div');

        messageDiv.className = `status-message ${type}`;
        messageDiv.textContent = message;

        messagesContainer.appendChild(messageDiv);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 5000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new SaarthiReader();
    
    // QR Code Generation
    const generateQRBtn = document.getElementById('generateQRBtn');
    const enrollmentForm = document.getElementById('enrollmentForm');
    
    if (enrollmentForm) {
        enrollmentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = collectFormData();
            if (formData.error) {
                alert(formData.error);
                return;
            }
            
            const qrData = encodePayload(formData.value);
            const qrCard = document.getElementById('qrCard');
            const qrDisplay = document.getElementById('qrCodeDisplay');
            
            if (qrCard && qrDisplay) {
                qrCard.classList.remove('hidden');
                renderQR(qrData)
                    .then(() => {
                        console.log('QR code generated successfully');
                    })
                    .catch(err => {
                        console.error('QR generation error:', err);
                        alert('Failed to generate QR code. Please try again.');
                    });
            }
        });
    }
    
    // QR Code Scanner
     const startCameraBtn = document.getElementById('startCamera');
     const stopCameraBtn = document.getElementById('stopCamera');
     const qrVideo = document.getElementById('qrVideo');
     
     if (startCameraBtn && stopCameraBtn && qrVideo) {
         startCameraBtn.addEventListener('click', function() {
             startQRScanner();
         });
         
         stopCameraBtn.addEventListener('click', function() {
             stopQRScanner();
         });
     }
     

    
    function startQRScanner() {
         if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
             alert('Your browser does not support camera access');
             return;
         }
         
         navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
             .then(function(stream) {
                 qrVideo.srcObject = stream;
                 qrVideo.play();
                 startCameraBtn.classList.add('hidden');
                 stopCameraBtn.classList.remove('hidden');
                 
                 // Set up canvas for scanning
                 const canvas = document.getElementById('qrCanvas');
                 const context = canvas.getContext('2d');
                 const scanInterval = setInterval(() => {
                     if (qrVideo.readyState === qrVideo.HAVE_ENOUGH_DATA) {
                         canvas.height = qrVideo.videoHeight;
                         canvas.width = qrVideo.videoWidth;
                         context.drawImage(qrVideo, 0, 0, canvas.width, canvas.height);
                         const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                         
                         try {
                             // Use jsQR to detect QR code
                             const code = jsQR(imageData.data, imageData.width, imageData.height);
                             if (code) {
                                 console.log('QR code detected:', code.data);
                                 clearInterval(scanInterval);
                                 stopQRScanner();
                                 
                                 // Display the scanned data
                                 const scanResultContainer = document.getElementById('scanResultContainer');
                                 const scanResultDetails = document.getElementById('scanResultDetails');
                                 if (scanResultContainer && scanResultDetails) {
                                     scanResultContainer.classList.remove('hidden');
                                     scanResultDetails.textContent = code.data;
                                 }
                             }
                         } catch (error) {
                             console.error('QR scanning error:', error);
                         }
                     }
                 }, 100);
                 
                 window.currentQrScanInterval = scanInterval;
             })
             .catch(function(error) {
                 console.error('Camera access error:', error);
                 alert('Failed to access camera: ' + error.message);
             });
     }
    
    function stopQRScanner() {
         if (qrVideo.srcObject) {
             qrVideo.srcObject.getTracks().forEach(track => track.stop());
             qrVideo.srcObject = null;
         }
         
         if (window.currentQrScanInterval) {
             clearInterval(window.currentQrScanInterval);
             window.currentQrScanInterval = null;
         }
         
         startCameraBtn.classList.remove('hidden');
         stopCameraBtn.classList.add('hidden');
     }
     

    
    function decodeQRData(data) {
        try {
            // Assuming data is base64 encoded JSON
            const jsonStr = decodeURIComponent(escape(atob(data)));
            return JSON.parse(jsonStr);
        } catch (e) {
            console.error('Decoding error:', e);
            throw new Error('Invalid QR data format');
        }
    }
    
    function displayScannedData(data) {
        const resultContainer = document.getElementById('scanResultContainer');
        const resultDetails = document.getElementById('scanResultDetails');
        
        if (resultContainer && resultDetails) {
            // Format the data for display
            let html = '<div class="scan-result-card">';
            
            if (data.n) html += `<div class="result-item"><span class="result-label">Name:</span> ${data.n}</div>`;
            if (data.a) html += `<div class="result-item"><span class="result-label">Aadhaar:</span> ${data.a.replace(/\d{4}(?=\d)/g, '$& ')}</div>`;
            if (data.d) html += `<div class="result-item"><span class="result-label">DOB:</span> ${data.d}</div>`;
            if (data.g) html += `<div class="result-item"><span class="result-label">Gender:</span> ${data.g}</div>`;
            if (data.r) html += `<div class="result-item"><span class="result-label">Address:</span> ${data.r}</div>`;
            if (data.p) html += `<div class="result-item"><span class="result-label">Phone:</span> ${data.p}</div>`;
            if (data.e) html += `<div class="result-item"><span class="result-label">Email:</span> ${data.e}</div>`;
            if (data.t) {
                const date = new Date(data.t);
                html += `<div class="result-item"><span class="result-label">Generated:</span> ${date.toLocaleString()}</div>`;
            }
            
            html += '</div>';
            resultDetails.innerHTML = html;
            resultContainer.classList.remove('hidden');
        }
    }
    
    function renderQR(qrText) {
         return new Promise((resolve, reject) => {
             const qrDisplay = document.getElementById('qrCodeDisplay');
             if (!qrDisplay) return reject(new Error('QR container missing'));
             qrDisplay.innerHTML = '';
             try {
                 // Use qrcodejs library loaded via CDN
                 new QRCode(qrDisplay, {
                     text: qrText,
                     width: 200,
                     height: 200,
                     colorDark: '#000000',
                     colorLight: '#ffffff',
                     correctLevel: QRCode.CorrectLevel.H
                 });
                 resolve(qrDisplay);
             } catch (e) {
                 console.error('QR generation error:', e);
                 reject(e);
             }
         });
     }
    
    function collectFormData() {
        const fullName = document.getElementById('fullName')?.value;
        const aadhaar = document.getElementById('aadhaar')?.value;
        
        if (!fullName || !aadhaar) {
            return { error: 'Please fill all required fields' };
        }
        
        return {
            value: {
                n: fullName,
                a: aadhaar,
                d: document.getElementById('dateOfBirth')?.value || '',
                g: document.querySelector('input[name="gender"]:checked')?.value || 'other',
                r: document.getElementById('address')?.value || '',
                p: document.getElementById('phone')?.value || '',
                e: document.getElementById('email')?.value || '',
                t: new Date().toISOString()
            }
        };
    }
    
    function encodePayload(data) {
        // In a real app, you would encrypt this data
        // For demo, we'll just base64 encode it
        const jsonStr = JSON.stringify(data);
        return btoa(unescape(encodeURIComponent(jsonStr)));
    }
});
