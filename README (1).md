# 🖼️ Image Ranker API - Backend

Backend API for AI-powered image ranking using Claude AI by Anthropic.

## 🚀 Features

- Upload up to 20 images (minimum 3)
- AI-powered ranking using Claude Sonnet 4
- RESTful API endpoints
- Support for multiple image formats (JPG, PNG, WebP)
- File upload and base64 image support
- Comprehensive error handling

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Anthropic API key ([Get one here](https://console.anthropic.com/))

## ⚙️ Installation

1. **Clone or download the files**

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**

Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:
```env
ANTHROPIC_API_KEY=your_actual_api_key_here
PORT=3000
NODE_ENV=development
```

## 🏃 Running the Server

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will start on `http://localhost:3000`

## 📡 API Endpoints

### 1. Health Check
```
GET /api/health
```

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

### 2. Rank Images (File Upload)
```
POST /api/rank
Content-Type: multipart/form-data
```

**Parameters:**
- `images` (files): Array of image files (min: 3, max: 20)

**Example using cURL:**
```bash
curl -X POST http://localhost:3000/api/rank \
  -F "images=@image1.jpg" \
  -F "images=@image2.jpg" \
  -F "images=@image3.jpg"
```

**Response:**
```json
{
  "success": true,
  "totalImages": 3,
  "rankings": [
    {
      "rank": 1,
      "imageIndex": 0,
      "reasoning": "Excellent composition with balanced lighting..."
    },
    {
      "rank": 2,
      "imageIndex": 2,
      "reasoning": "Strong color palette and visual appeal..."
    },
    {
      "rank": 3,
      "imageIndex": 1,
      "reasoning": "Good subject matter but could improve contrast..."
    }
  ],
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

### 3. Rank Images (Base64)
```
POST /api/rank-base64
Content-Type: application/json
```

**Request Body:**
```json
{
  "images": [
    {
      "data": "base64_encoded_image_data",
      "mimeType": "image/jpeg"
    },
    {
      "data": "base64_encoded_image_data",
      "mimeType": "image/png"
    }
  ]
}
```

**Response:** Same as `/api/rank`

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key | Required |
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment mode | development |

### File Upload Limits

- Maximum file size: 10MB per image
- Maximum files: 20 images
- Minimum files: 3 images
- Supported formats: JPG, JPEG, PNG, WebP, GIF

## 🛠️ Frontend Integration

Update your frontend HTML file to use the backend API:

```javascript
// Replace the direct API call with:
const response = await fetch("http://localhost:3000/api/rank-base64", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
    },
    body: JSON.stringify({
        images: uploadedImages.map(img => ({
            data: img.data,
            mimeType: img.file.type
        }))
    })
});

const data = await response.json();
if (data.success) {
    displayResults(data.rankings);
}
```

## 🐛 Error Handling

The API returns appropriate HTTP status codes and error messages:

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 400 | Bad Request (invalid input) |
| 401 | Unauthorized (invalid API key) |
| 429 | Too Many Requests (rate limit) |
| 500 | Internal Server Error |

**Example Error Response:**
```json
{
  "error": "Minimum 3 images required",
  "message": "Please upload at least 3 images to rank"
}
```

## 📦 Project Structure

```
image-ranker-api/
├── server.js           # Main server file
├── package.json        # Dependencies
├── .env               # Environment variables (create this)
├── .env.example       # Example environment file
└── README.md          # This file
```

## 🚢 Deployment

### Deploy to Heroku:
```bash
heroku create your-app-name
heroku config:set ANTHROPIC_API_KEY=your_key
git push heroku main
```

### Deploy to Railway:
1. Connect your GitHub repository
2. Add `ANTHROPIC_API_KEY` in environment variables
3. Deploy automatically

### Deploy to Vercel:
```bash
vercel
```
Add environment variable in Vercel dashboard.

## 💡 Tips

1. **Get an Anthropic API key**: Visit [console.anthropic.com](https://console.anthropic.com/)
2. **Enable CORS**: The server allows all origins by default. Restrict this in production.
3. **Rate Limiting**: Consider adding rate limiting for production use
4. **Image Optimization**: Compress images before upload for better performance

## 🔐 Security Notes

- Never commit `.env` file to version control
- Always use environment variables for sensitive data
- Implement rate limiting in production
- Validate and sanitize all inputs
- Use HTTPS in production

## 📝 License

MIT

## 👨‍💻 Author

Ravi Yadav

## 🤝 Contributing

Feel free to submit issues and pull requests!

---

Made with ❤️ using Claude AI by Anthropic
