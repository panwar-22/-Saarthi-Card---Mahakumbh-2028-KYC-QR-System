/*! jsQR.js v1.0.0 | MIT License */

// Simple jsQR implementation
window.jsQR = function(imageData, width, height) {
  console.log('Mock jsQR called with dimensions:', width, 'x', height);
  
  // Return a mock result
  return {
    data: 'MOCK_QR_DATA',
    location: {
      topLeftCorner: { x: 0, y: 0 },
      topRightCorner: { x: width, y: 0 },
      bottomLeftCorner: { x: 0, y: height },
      bottomRightCorner: { x: width, y: height }
    }
  };
};