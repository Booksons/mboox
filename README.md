# Flipping eBook Builder

A modern web application for creating interactive ebooks with page-flipping effects, multimedia support, and narration capabilities.

## Features

- **Page Flipping Animation**: Beautiful page-turning effects for an authentic reading experience
- **Multiple Upload Formats**: Support for images, Word documents (.doc, .docx), and PDF files
- **Text Customization**: Font family selector and adjustable font size/line height sliders
- **Multimedia Support**:
  - Upload images for individual pages
  - Add MP3 audio files
  - Embed MP4 video files
  - Specify exactly which page each media element should appear on
- **Narration Options**:
  - Upload custom narration audio per page
  - Generate text-to-speech narration from page content
  - Choose from available system voices
- **Export Options**:
  - Export as standalone HTML file
  - Save project as JSON for later editing

## Getting Started

### Installation

No installation required! Simply open `index.html` in a modern web browser.

### Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (for CDN libraries)

## How to Use

### 1. Uploading Content

**Bulk Upload Images:**
- Click "Upload Images" in the left control panel
- Select multiple image files
- Each image will create a new page

**Upload Word Documents:**
- Click "Upload Word Document"
- Select a .doc or .docx file
- The document will be split into pages automatically

**Upload PDF:**
- Click "Upload PDF"
- Select a PDF file
- Each PDF page becomes an ebook page with text and image

### 2. Customizing Text

Use the sliders in the "Text Styling" section:
- **Font Family**: Choose from 8 different fonts
- **Font Size**: Adjust from 10px to 36px
- **Line Height**: Control spacing between lines (1.0 to 3.0)

All changes apply to all pages in real-time.

### 3. Managing Pages

**Add New Page:**
- Click "+ Add New Page" button in the left panel

**Edit a Page:**
- Click on any page in the "Page Management" list
- The page will be selected for editing in the right panel

**Navigate Pages:**
- Use "Previous" and "Next" buttons below the book
- Or use keyboard arrow keys (← →)

### 4. Adding Media to Pages

In the right "Page Editor" panel:

**Add Image:**
- Click "Upload Image" under "Media for This Page"
- The image will appear on the currently selected page

**Add Audio (MP3):**
- Click "Upload Audio (MP3)"
- Audio player will appear on the page

**Add Video (MP4):**
- Click "Upload Video (MP4)"
- Video player will be embedded on the page

**Remove Media:**
- Click the "Remove" button on any media preview

### 5. Adding Narration

For each page, you can add narration:

**No Narration:**
- Select this option to have no narration

**Text-to-Speech:**
1. Select "Text-to-Speech" option
2. Choose a voice from the dropdown
3. Click "Preview" to hear the narration
4. Click "Generate Narration" to save

**Upload Narration:**
1. Select "Upload Narration" option
2. Click "Upload Narration Audio"
3. Select an MP3 file with your custom narration

### 6. Exporting Your eBook

**Export as HTML:**
- Click "Export as HTML" button
- Downloads a standalone HTML file you can share
- All media is embedded as base64

**Save Project:**
- Click "Save Project" button
- Downloads a JSON file with your ebook data
- Can be loaded later for further editing

## Tips

- The page list shows badges for media types:
  - 📷 Image
  - 🎵 Audio
  - 🎥 Video
  - 🎤 Narration

- Pages are displayed two at a time (like an open book)
- The current page being edited is highlighted in the page list
- Use keyboard shortcuts (← →) for quick navigation

## Technical Details

### Technologies Used

- HTML5, CSS3, JavaScript (ES6+)
- [PDF.js](https://mozilla.github.io/pdf.js/) - PDF parsing
- [Mammoth.js](https://github.com/mwilliamson/mammoth.js) - Word document parsing
- Web Speech API - Text-to-speech
- FileReader API - File uploads

### Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### File Size Limitations

- Media files are embedded as base64
- Keep individual files under 10MB for best performance
- Total project size depends on browser memory limits

## Troubleshooting

**PDF upload not working:**
- Ensure you have an internet connection (PDF.js loads from CDN)
- Check browser console for errors

**TTS voices not appearing:**
- Some browsers have limited TTS support
- Try reloading the page
- Check browser TTS settings

**Export file too large:**
- Consider reducing image quality before upload
- Use compressed video formats
- Split very large projects into multiple ebooks

## Future Enhancements

Potential features for future versions:
- Load saved projects
- More page transition effects
- Background music support
- Table of contents generation
- Mobile-responsive design
- Cloud storage integration
- Collaboration features

## License

This project is provided as-is for educational and personal use.

## Support

For issues or questions, please check the troubleshooting section above.
