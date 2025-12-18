const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit per file
        files: 20 // Maximum 20 files
    },
    fileFilter: (req, file, cb) => {
        // Accept only image files
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Image Ranker API',
        version: '1.0.0',
        endpoints: {
            '/api/rank': 'POST - Rank images using AI',
            '/api/health': 'GET - Check API health'
        }
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString()
    });
});

// Main ranking endpoint
app.post('/api/rank', upload.array('images', 20), async (req, res) => {
    try {
        // Validate request
        if (!req.files || req.files.length < 3) {
            return res.status(400).json({
                error: 'Minimum 3 images required',
                message: 'Please upload at least 3 images to rank'
            });
        }

        if (req.files.length > 20) {
            return res.status(400).json({
                error: 'Too many images',
                message: 'Maximum 20 images allowed'
            });
        }

        console.log(`Processing ${req.files.length} images...`);

        // Convert images to base64 for Claude API
        const imageContents = req.files.map(file => ({
            type: "image",
            source: {
                type: "base64",
                media_type: file.mimetype,
                data: file.buffer.toString('base64')
            }
        }));

        // Call Claude API
        const response = await axios.post(
            'https://api.anthropic.com/v1/messages',
            {
                model: "claude-sonnet-4-20250514",
                max_tokens: 2000,
                messages: [{
                    role: "user",
                    content: [
                        ...imageContents,
                        {
                            type: "text",
                            text: `Please analyze these ${req.files.length} images and rank the top 3 based on overall visual quality, composition, aesthetic appeal, and impact. 

Return ONLY a JSON object with this exact structure (no markdown, no backticks, no preamble):
{
  "rankings": [
    {
      "rank": 1,
      "imageIndex": 0,
      "reasoning": "Brief explanation of why this is #1"
    },
    {
      "rank": 2,
      "imageIndex": 1,
      "reasoning": "Brief explanation of why this is #2"
    },
    {
      "rank": 3,
      "imageIndex": 2,
      "reasoning": "Brief explanation of why this is #3"
    }
  ]
}

The imageIndex should be 0-based (0 to ${req.files.length - 1}).`
                        }
                    ]
                }]
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': process.env.ANTHROPIC_API_KEY,
                    'anthropic-version': '2023-06-01'
                }
            }
        );

        // Extract and parse response
        const textContent = response.data.content.find(item => item.type === 'text')?.text || '';
        const cleanText = textContent.replace(/```json|```/g, '').trim();
        const rankings = JSON.parse(cleanText);

        console.log('Rankings generated successfully');

        // Return results
        res.json({
            success: true,
            totalImages: req.files.length,
            rankings: rankings.rankings,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error processing images:', error.message);
        
        // Handle specific errors
        if (error.response) {
            return res.status(error.response.status).json({
                error: 'API Error',
                message: error.response.data.error?.message || 'Failed to process images with AI',
                details: error.response.data
            });
        }

        res.status(500).json({
            error: 'Internal Server Error',
            message: error.message || 'Failed to rank images'
        });
    }
});

// Alternative endpoint for base64 images (used by frontend)
app.post('/api/rank-base64', async (req, res) => {
    try {
        const { images } = req.body;

        // Validate request
        if (!images || !Array.isArray(images) || images.length < 3) {
            return res.status(400).json({
                error: 'Minimum 3 images required',
                message: 'Please provide at least 3 images to rank'
            });
        }

        if (images.length > 20) {
            return res.status(400).json({
                error: 'Too many images',
                message: 'Maximum 20 images allowed'
            });
        }

        console.log(`Processing ${images.length} base64 images...`);

        // Prepare images for Claude API
        const imageContents = images.map(img => ({
            type: "image",
            source: {
                type: "base64",
                media_type: img.mimeType || 'image/jpeg',
                data: img.data.includes(',') ? img.data.split(',')[1] : img.data
            }
        }));

        // Call Claude API
        const response = await axios.post(
            'https://api.anthropic.com/v1/messages',
            {
                model: "claude-sonnet-4-20250514",
                max_tokens: 2000,
                messages: [{
                    role: "user",
                    content: [
                        ...imageContents,
                        {
                            type: "text",
                            text: `Please analyze these ${images.length} images and rank the top 3 based on overall visual quality, composition, aesthetic appeal, and impact. 

Return ONLY a JSON object with this exact structure (no markdown, no backticks, no preamble):
{
  "rankings": [
    {
      "rank": 1,
      "imageIndex": 0,
      "reasoning": "Brief explanation of why this is #1"
    },
    {
      "rank": 2,
      "imageIndex": 1,
      "reasoning": "Brief explanation of why this is #2"
    },
    {
      "rank": 3,
      "imageIndex": 2,
      "reasoning": "Brief explanation of why this is #3"
    }
  ]
}

The imageIndex should be 0-based (0 to ${images.length - 1}).`
                        }
                    ]
                }]
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': process.env.ANTHROPIC_API_KEY,
                    'anthropic-version': '2023-06-01'
                }
            }
        );

        // Extract and parse response
        const textContent = response.data.content.find(item => item.type === 'text')?.text || '';
        const cleanText = textContent.replace(/```json|```/g, '').trim();
        const rankings = JSON.parse(cleanText);

        console.log('Rankings generated successfully');

        // Return results
        res.json({
            success: true,
            totalImages: images.length,
            rankings: rankings.rankings,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error processing images:', error.message);
        
        if (error.response) {
            return res.status(error.response.status).json({
                error: 'API Error',
                message: error.response.data.error?.message || 'Failed to process images with AI',
                details: error.response.data
            });
        }

        res.status(500).json({
            error: 'Internal Server Error',
            message: error.message || 'Failed to rank images'
        });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                error: 'File too large',
                message: 'Each image must be less than 10MB'
            });
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                error: 'Too many files',
                message: 'Maximum 20 images allowed'
            });
        }
    }
    
    res.status(500).json({
        error: 'Server Error',
        message: error.message
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: 'The requested endpoint does not exist'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Image Ranker API running on http://localhost:${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔑 API Key configured: ${process.env.ANTHROPIC_API_KEY ? 'Yes' : 'No'}`);
});

module.exports = app;
