const express = require('express');
const cors = require('cors');
const path = require('path');
const { Storage } = require('@google-cloud/storage');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize Google Cloud Storage
const storage = new Storage({
  projectId: process.env.GCP_PROJECT_ID,
  keyFilename: process.env.GCP_KEY_FILE // Path to your service account key file
});

// Route to test server connectivity
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Server is working!',
    timestamp: new Date().toISOString()
  });
});

// Route to fetch LaTeX file from GCP bucket
app.post('/api/fetch-latex', async (req, res) => {
  try {
    const { bucketName, fileName } = req.body;
    
    if (!bucketName || !fileName) {
      return res.status(400).json({ error: 'Bucket name and file name are required' });
    }

    const bucket = storage.bucket(bucketName);
    const file = bucket.file(fileName);

    // Check if file exists
    const [exists] = await file.exists();
    if (!exists) {
      return res.status(404).json({ error: 'File not found in bucket' });
    }

    // Download file content
    const [content] = await file.download();
    const latexContent = content.toString('utf8');

    res.json({ 
      success: true, 
      content: latexContent,
      fileName: fileName 
    });

  } catch (error) {
    console.error('Error fetching file:', error);
    res.status(500).json({ 
      error: 'Failed to fetch file from GCP bucket',
      details: error.message 
    });
  }
});

// Route to save edited content back to GCP bucket (optional)
app.post('/api/save-latex', async (req, res) => {
  try {
    const { bucketName, fileName, content } = req.body;
    
    if (!bucketName || !fileName || !content) {
      return res.status(400).json({ error: 'Bucket name, file name, and content are required' });
    }

    const bucket = storage.bucket(bucketName);
    const file = bucket.file(fileName);

    await file.save(content, {
      metadata: {
        contentType: 'text/plain',
      },
    });

    res.json({ 
      success: true, 
      message: 'File saved successfully' 
    });

  } catch (error) {
    console.error('Error saving file:', error);
    res.status(500).json({ 
      error: 'Failed to save file to GCP bucket',
      details: error.message 
    });
  }
});

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
