# LaTeX Physics Exam Converter

A web application for loading, viewing, and editing LaTeX files from Google Cloud Platform buckets. Specifically designed for physics exam scripts that have been extracted from handwritten text using LLM and stored in LaTeX format.

## Features

- 📁 **GCP Integration**: Load LaTeX files directly from Google Cloud Storage buckets
- ✏️ **Interactive Editing**: Edit mathematical expressions using MathLive's rich editor
- 👁️ **Live Preview**: Real-time rendering of LaTeX content with proper mathematical formatting
- 💾 **Save Changes**: Save edited content back to your GCP bucket
- 📤 **Export**: Download edited LaTeX files locally
- 🔄 **Raw LaTeX View**: Toggle between visual editor and raw LaTeX code

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Google Cloud Platform

1. Create a service account in your GCP project
2. Download the service account key file (JSON)
3. Grant the service account access to your Cloud Storage buckets

### 3. Environment Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update the `.env` file with your configuration:
   ```
   GCP_PROJECT_ID=your-gcp-project-id
   GCP_KEY_FILE=path/to/your/service-account-key.json
   PORT=3000
   ```

### 4. Run the Application

```bash
npm start
```

The application will be available at `http://localhost:3000`

## Usage

1. **Enter GCP Details**: Input your bucket name and file path
2. **Load File**: Click "Load LaTeX File" to fetch content from GCP
3. **Edit Content**: 
   - Use the interactive math editor for mathematical expressions
   - Edit text sections directly in text areas
   - Toggle raw LaTeX view for direct code editing
4. **Preview**: View the rendered output in real-time
5. **Save**: Save changes back to your GCP bucket
6. **Export**: Download the edited LaTeX file locally

## Project Structure

```
latex-converter/
├── public/
│   ├── index.html          # Main HTML interface
│   ├── styles.css          # Application styling
│   └── app.js             # Frontend JavaScript logic
├── server.js              # Express server with GCP integration
├── package.json           # Node.js dependencies
├── .env.example          # Environment configuration template
└── README.md             # This file
```

## API Endpoints

- `POST /api/fetch-latex` - Fetch LaTeX file from GCP bucket
- `POST /api/save-latex` - Save edited content back to GCP bucket

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Math Rendering**: MathLive library
- **Backend**: Node.js, Express.js
- **Cloud Storage**: Google Cloud Storage
- **Styling**: Modern CSS with gradients and animations

## Security Notes

- Keep your GCP service account key file secure
- Add `.env` to your `.gitignore` file
- Ensure proper IAM permissions for your service account

## Troubleshooting

### Common Issues

1. **File not found**: Verify bucket name and file path are correct
2. **Authentication errors**: Check your service account key file path and permissions
3. **CORS issues**: Ensure your GCP bucket has proper CORS configuration if needed

### Debug Mode

Check the browser console and server logs for detailed error messages.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details
