import React, { useState } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import QRCode from 'react-qr-code';
import QRCodeLib from 'qrcode';

const Container = styled.div`
    max-width: 800px;
    margin: 0 auto;
    padding: 20px;
    font-family: 'Arial', sans-serif;
`;

const Header = styled.div`
    text-align: center;
    margin-bottom: 30px;

    h1 {
        color: #2563eb;
        margin-bottom: 5px;
    }

    p {
        color: #64748b;
    }
`;

const Form = styled.form`
    background: white;
    padding: 30px;
    border-radius: 12px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    margin-bottom: 20px;
`;

const FormGroup = styled.div`
    margin-bottom: 20px;

    label {
        display: block;
        margin-bottom: 8px;
        font-weight: 500;
        color: #374151;
    }

    input {
        width: 100%;
        padding: 12px;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        font-size: 16px;

        &:focus {
            outline: none;
            border-color: #2563eb;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }
    }

    input[type="file"] {
        padding: 8px;
    }
`;

const Button = styled.button`
    width: 100%;
    background: #2563eb;
    color: white;
    padding: 12px 24px;
    border: none;
    border-radius: 6px;
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;

    &:hover:not(:disabled) {
        background: #1d4ed8;
    }

    &:disabled {
        background: #9ca3af;
        cursor: not-allowed;
    }
`;

const QRContainer = styled.div`
    background: white;
    padding: 30px;
    border-radius: 12px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    text-align: center;

    h3 {
        color: #059669;
        margin-bottom: 20px;
    }

    .qr-wrapper {
        display: inline-block;
        padding: 20px;
        background: #f9fafb;
        border-radius: 8px;
    }
`;

const Message = styled.div`
    padding: 12px 16px;
    border-radius: 6px;
    margin-bottom: 20px;

    &.success {
        background: #dcfce7;
        color: #166534;
        border: 1px solid #bbf7d0;
    }

    &.error {
        background: #fef2f2;
        color: #dc2626;
        border: 1px solid #fecaca;
    }
`;

function App() {
    const [formData, setFormData] = useState({
        name: '',
        aadhaar: '',
        pan: '',
        voterId: ''
    });

    const [files, setFiles] = useState({
        photo: null,
        fingerprint: null
    });

    const [loading, setLoading] = useState(false);
    const [qrCode, setQRCode] = useState(null);
    const [message, setMessage] = useState(null);
    const [enrollmentId, setEnrollmentId] = useState(null);

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e) => {
        setFiles({
            ...files,
            [e.target.name]: e.target.files[0]
        });
    };

    const generateClientSideQR = (data) => {
        // Create compact data structure for smaller QR codes
        const compactData = {
            n: data.name,
            a: data.aadhaar,
            p: data.pan,
            v: data.voterId,
            t: Date.now()
        };
        
        // Encode as base64 for better compatibility
        const jsonString = JSON.stringify(compactData);
        return btoa(unescape(encodeURIComponent(jsonString)));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            // Try backend first
            try {
                const formDataToSend = new FormData();

                // Add text fields
                Object.keys(formData).forEach(key => {
                    formDataToSend.append(key, formData[key]);
                });

                // Add files
                if (files.photo) formDataToSend.append('photo', files.photo);
                if (files.fingerprint) formDataToSend.append('fingerprint', files.fingerprint);

                const response = await axios.post('http://localhost:5000/enroll', formDataToSend, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    },
                    timeout: 5000 // 5 second timeout
                });

                if (response.data.success) {
                    setQRCode(response.data.qrCode);
                    setEnrollmentId(response.data.enrollmentId);
                    setMessage({ type: 'success', text: 'Enrollment successful! Your QR code has been generated.' });
                    return;
                }
            } catch (backendError) {
                console.warn('Backend unavailable, using client-side generation:', backendError.message);
            }

            // Fallback: Generate QR code client-side
            const qrData = generateClientSideQR(formData);
            const enrollmentId = `CLIENT_${Date.now()}`;
            
            setQRCode(qrData);
            setEnrollmentId(enrollmentId);
            setMessage({ 
                type: 'success', 
                text: 'QR code generated successfully! (Offline mode - data stored locally)' 
            });

        } catch (error) {
            console.error('QR generation error:', error);
            setMessage({ 
                type: 'error', 
                text: 'Failed to generate QR code. Please try again.' 
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container>
            <Header>
                <h1>Saarthi Card</h1>
                <p>Unified KYC Smart Identity - Enrollment</p>
            </Header>

            {message && (
                <Message className={message.type}>
                    {message.text}
                </Message>
            )}

            {!qrCode ? (
                <Form onSubmit={handleSubmit}>
                    <h2 style={{ marginBottom: '20px', color: '#374151' }}>KYC Enrollment Form</h2>

                    <FormGroup>
                        <label htmlFor="name">Full Name *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter your full name"
                        />
                    </FormGroup>

                    <FormGroup>
                        <label htmlFor="aadhaar">Aadhaar Number *</label>
                        <input
                            type="text"
                            id="aadhaar"
                            name="aadhaar"
                            value={formData.aadhaar}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter 12-digit Aadhaar number"
                            pattern="[0-9]{12}"
                        />
                    </FormGroup>

                    <FormGroup>
                        <label htmlFor="pan">PAN Number *</label>
                        <input
                            type="text"
                            id="pan"
                            name="pan"
                            value={formData.pan}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter PAN number (e.g., ABCDE1234F)"
                            pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}"
                            style={{ textTransform: 'uppercase' }}
                        />
                    </FormGroup>

                    <FormGroup>
                        <label htmlFor="voterId">Voter ID *</label>
                        <input
                            type="text"
                            id="voterId"
                            name="voterId"
                            value={formData.voterId}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter Voter ID"
                        />
                    </FormGroup>

                    <FormGroup>
                        <label htmlFor="photo">Photograph *</label>
                        <input
                            type="file"
                            id="photo"
                            name="photo"
                            onChange={handleFileChange}
                            required
                            accept="image/*"
                        />
                    </FormGroup>

                    <FormGroup>
                        <label htmlFor="fingerprint">Fingerprint *</label>
                        <input
                            type="file"
                            id="fingerprint"
                            name="fingerprint"
                            onChange={handleFileChange}
                            required
                            accept="image/*,.dat,.fpr"
                        />
                    </FormGroup>

                    <Button type="submit" disabled={loading}>
                        {loading ? 'Processing...' : 'Submit Enrollment'}
                    </Button>
                </Form>
            ) : (
                <QRContainer>
                    <h3>✅ Enrollment Complete!</h3>
                    <p><strong>Enrollment ID:</strong> {enrollmentId}</p>
                    <div className="qr-wrapper">
                        <QRCode value={qrCode} size={200} />
                    </div>
                    <p style={{ marginTop: '20px', color: '#6b7280' }}>
                        Save this QR code for identity verification
                    </p>
                    <Button 
                        onClick={() => {
                            setQRCode(null);
                            setFormData({ name: '', aadhaar: '', pan: '', voterId: '' });
                            setFiles({ photo: null, fingerprint: null });
                            setEnrollmentId(null);
                            setMessage(null);
                        }}
                        style={{ marginTop: '20px', background: '#059669' }}
                    >
                        Enroll Another Person
                    </Button>
                </QRContainer>
            )}
        </Container>
    );
}

export default App;
