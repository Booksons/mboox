// eBook Builder Application
class EBookBuilder {
    constructor() {
        this.pages = [];
        this.currentPageIndex = 0;
        this.currentEditingPageIndex = 0;
        this.globalFontFamily = 'Arial, sans-serif';
        this.globalFontSize = 16;
        this.globalLineHeight = 1.6;
        this.availableVoices = [];

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadVoices();
        this.addInitialPages();
        this.render();
    }

    setupEventListeners() {
        // File uploads
        document.getElementById('image-upload').addEventListener('change', (e) => this.handleBulkImageUpload(e));
        document.getElementById('word-upload').addEventListener('change', (e) => this.handleWordUpload(e));
        document.getElementById('pdf-upload').addEventListener('change', (e) => this.handlePDFUpload(e));

        // Text controls
        document.getElementById('font-family').addEventListener('change', (e) => {
            this.globalFontFamily = e.target.value;
            this.updateAllPagesStyle();
        });

        document.getElementById('font-size').addEventListener('input', (e) => {
            this.globalFontSize = e.target.value;
            document.getElementById('font-size-value').textContent = e.target.value;
            this.updateAllPagesStyle();
        });

        document.getElementById('line-height').addEventListener('input', (e) => {
            this.globalLineHeight = e.target.value;
            document.getElementById('line-height-value').textContent = e.target.value;
            this.updateAllPagesStyle();
        });

        // Page management
        document.getElementById('add-page-btn').addEventListener('click', () => this.addPage());
        document.getElementById('prev-page').addEventListener('click', () => this.previousPage());
        document.getElementById('next-page').addEventListener('click', () => this.nextPage());

        // Page editor
        document.getElementById('page-image-upload').addEventListener('change', (e) => this.handlePageImageUpload(e));
        document.getElementById('page-audio-upload').addEventListener('change', (e) => this.handlePageAudioUpload(e));
        document.getElementById('page-video-upload').addEventListener('change', (e) => this.handlePageVideoUpload(e));
        document.getElementById('update-page-btn').addEventListener('click', () => this.updateCurrentPage());
        document.getElementById('delete-page-btn').addEventListener('click', () => this.deletePage());

        // Narration
        document.querySelectorAll('input[name="narration-type"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.handleNarrationTypeChange(e));
        });
        document.getElementById('preview-tts-btn').addEventListener('click', () => this.previewTTS());
        document.getElementById('generate-tts-btn').addEventListener('click', () => this.generateTTS());
        document.getElementById('narration-upload').addEventListener('change', (e) => this.handleNarrationUpload(e));

        // Export
        document.getElementById('export-html-btn').addEventListener('click', () => this.exportAsHTML());
        document.getElementById('save-project-btn').addEventListener('click', () => this.saveProject());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
            if (e.key === 'ArrowLeft') this.previousPage();
            if (e.key === 'ArrowRight') this.nextPage();
        });
    }

    loadVoices() {
        const loadVoicesWhenAvailable = () => {
            this.availableVoices = speechSynthesis.getVoices();
            if (this.availableVoices.length > 0) {
                this.populateVoiceDropdown();
            }
        };

        loadVoicesWhenAvailable();
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = loadVoicesWhenAvailable;
        }
    }

    populateVoiceDropdown() {
        const voiceSelect = document.getElementById('tts-voice');
        voiceSelect.innerHTML = '';

        this.availableVoices.forEach((voice, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${voice.name} (${voice.lang})`;
            voiceSelect.appendChild(option);
        });
    }

    addInitialPages() {
        this.addPage({ content: 'Welcome to your eBook!\n\nClick "Add New Page" to add more pages.\n\nUse the editor panel on the right to edit this page.' });
        this.addPage({ content: 'This is page 2.\n\nYou can add text, images, audio, and video to each page.' });
    }

    addPage(pageData = {}) {
        const page = {
            id: Date.now() + Math.random(),
            content: pageData.content || '',
            image: pageData.image || null,
            audio: pageData.audio || null,
            video: pageData.video || null,
            narration: pageData.narration || null,
            narrationType: pageData.narrationType || 'none'
        };

        this.pages.push(page);
        this.render();
        return page;
    }

    deletePage() {
        if (this.pages.length <= 1) {
            alert('You must have at least one page.');
            return;
        }

        if (confirm('Are you sure you want to delete this page?')) {
            this.pages.splice(this.currentEditingPageIndex, 1);
            if (this.currentEditingPageIndex >= this.pages.length) {
                this.currentEditingPageIndex = this.pages.length - 1;
            }
            if (this.currentPageIndex >= this.pages.length) {
                this.currentPageIndex = this.pages.length - 1;
            }
            this.render();
        }
    }

    updateCurrentPage() {
        const page = this.pages[this.currentEditingPageIndex];
        const content = document.getElementById('page-content').value;
        page.content = content;

        this.render();
        this.showToast('Page updated successfully!');
    }

    previousPage() {
        if (this.currentPageIndex > 0) {
            this.currentPageIndex--;
            this.renderBook();
        }
    }

    nextPage() {
        if (this.currentPageIndex < this.pages.length - 1) {
            this.currentPageIndex++;
            this.renderBook();
        }
    }

    selectPageForEditing(index) {
        this.currentEditingPageIndex = index;
        this.currentPageIndex = index;
        this.render();
    }

    // File upload handlers
    async handleBulkImageUpload(e) {
        const files = Array.from(e.target.files);
        this.showLoading();

        for (const file of files) {
            const imageData = await this.fileToBase64(file);
            this.addPage({ image: imageData });
        }

        this.hideLoading();
        this.showToast(`Added ${files.length} image page(s)`);
        e.target.value = '';
    }

    async handleWordUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        this.showLoading();

        try {
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            const text = result.value;

            // Split text into pages (roughly 500 characters per page)
            const pages = this.splitTextIntoPages(text, 500);
            pages.forEach(pageText => {
                this.addPage({ content: pageText });
            });

            this.hideLoading();
            this.showToast(`Added ${pages.length} pages from Word document`);
        } catch (error) {
            console.error('Error reading Word file:', error);
            alert('Error reading Word file. Please try again.');
            this.hideLoading();
        }

        e.target.value = '';
    }

    async handlePDFUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        this.showLoading();

        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const text = textContent.items.map(item => item.str).join(' ');

                // Render page as image
                const viewport = page.getViewport({ scale: 1.5 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const context = canvas.getContext('2d');

                await page.render({
                    canvasContext: context,
                    viewport: viewport
                }).promise;

                const imageData = canvas.toDataURL('image/png');
                this.addPage({ content: text, image: imageData });
            }

            this.hideLoading();
            this.showToast(`Added ${pdf.numPages} pages from PDF`);
        } catch (error) {
            console.error('Error reading PDF:', error);
            alert('Error reading PDF file. Please try again.');
            this.hideLoading();
        }

        e.target.value = '';
    }

    async handlePageImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const imageData = await this.fileToBase64(file);
        this.pages[this.currentEditingPageIndex].image = imageData;
        this.render();
        e.target.value = '';
    }

    async handlePageAudioUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const audioData = await this.fileToBase64(file);
        this.pages[this.currentEditingPageIndex].audio = audioData;
        this.render();
        e.target.value = '';
    }

    async handlePageVideoUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const videoData = await this.fileToBase64(file);
        this.pages[this.currentEditingPageIndex].video = videoData;
        this.render();
        e.target.value = '';
    }

    async handleNarrationUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const narrationData = await this.fileToBase64(file);
        this.pages[this.currentEditingPageIndex].narration = narrationData;
        this.pages[this.currentEditingPageIndex].narrationType = 'upload';
        this.render();
        e.target.value = '';
    }

    handleNarrationTypeChange(e) {
        const type = e.target.value;
        document.getElementById('tts-controls').classList.toggle('hidden', type !== 'tts');
        document.getElementById('upload-narration-controls').classList.toggle('hidden', type !== 'upload');
        this.pages[this.currentEditingPageIndex].narrationType = type;
    }

    previewTTS() {
        const page = this.pages[this.currentEditingPageIndex];
        const voiceIndex = document.getElementById('tts-voice').value;
        const voice = this.availableVoices[voiceIndex];

        if (!page.content) {
            alert('Please add some text content first.');
            return;
        }

        const utterance = new SpeechSynthesisUtterance(page.content);
        utterance.voice = voice;
        speechSynthesis.speak(utterance);
    }

    async generateTTS() {
        const page = this.pages[this.currentEditingPageIndex];
        const voiceIndex = document.getElementById('tts-voice').value;

        if (!page.content) {
            alert('Please add some text content first.');
            return;
        }

        // Note: Browser TTS doesn't provide audio file export directly
        // In a real implementation, you'd use a server-side TTS API
        this.showToast('TTS generated (preview only in browser)');
        page.narrationType = 'tts';
        page.narrationVoice = voiceIndex;
        this.render();
    }

    // Utility functions
    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    splitTextIntoPages(text, charsPerPage) {
        const pages = [];
        const paragraphs = text.split('\n\n');
        let currentPage = '';

        paragraphs.forEach(para => {
            if ((currentPage + para).length > charsPerPage && currentPage.length > 0) {
                pages.push(currentPage.trim());
                currentPage = para;
            } else {
                currentPage += (currentPage ? '\n\n' : '') + para;
            }
        });

        if (currentPage) {
            pages.push(currentPage.trim());
        }

        return pages.length > 0 ? pages : [text];
    }

    updateAllPagesStyle() {
        this.render();
    }

    // Rendering
    render() {
        this.renderPageList();
        this.renderBook();
        this.renderEditor();
    }

    renderPageList() {
        const pageList = document.getElementById('page-list');
        pageList.innerHTML = '';

        this.pages.forEach((page, index) => {
            const pageItem = document.createElement('div');
            pageItem.className = `page-item ${index === this.currentEditingPageIndex ? 'active' : ''}`;
            pageItem.onclick = () => this.selectPageForEditing(index);

            const badges = [];
            if (page.image) badges.push('<span class="badge">📷</span>');
            if (page.audio) badges.push('<span class="badge">🎵</span>');
            if (page.video) badges.push('<span class="badge">🎥</span>');
            if (page.narration || page.narrationType === 'tts') badges.push('<span class="badge">🎤</span>');

            pageItem.innerHTML = `
                <div class="page-item-info">
                    <strong>Page ${index + 1}</strong>
                    <div>${page.content.substring(0, 30)}${page.content.length > 30 ? '...' : ''}</div>
                </div>
                <div class="page-item-badges">${badges.join('')}</div>
            `;

            pageList.appendChild(pageItem);
        });
    }

    renderBook() {
        const flipbook = document.getElementById('flipbook');
        flipbook.innerHTML = '';

        const currentPage = this.pages[this.currentPageIndex];
        const nextPage = this.pages[this.currentPageIndex + 1];

        // Render current page (left side)
        if (currentPage) {
            const pageElement = this.createPageElement(currentPage, this.currentPageIndex);
            pageElement.classList.add('left');
            flipbook.appendChild(pageElement);
        }

        // Render next page (right side)
        if (nextPage) {
            const pageElement = this.createPageElement(nextPage, this.currentPageIndex + 1);
            pageElement.classList.add('right');
            flipbook.appendChild(pageElement);
        }

        // Update page indicator
        document.getElementById('current-page').textContent = this.currentPageIndex + 1;
        document.getElementById('total-pages').textContent = this.pages.length;

        // Update button states
        document.getElementById('prev-page').disabled = this.currentPageIndex === 0;
        document.getElementById('next-page').disabled = this.currentPageIndex >= this.pages.length - 1;
    }

    createPageElement(page, index) {
        const pageDiv = document.createElement('div');
        pageDiv.className = 'page';
        pageDiv.style.fontFamily = this.globalFontFamily;
        pageDiv.style.fontSize = `${this.globalFontSize}px`;
        pageDiv.style.lineHeight = this.globalLineHeight;

        let mediaHTML = '';

        if (page.image) {
            mediaHTML += `<div class="page-media"><img src="${page.image}" alt="Page image"></div>`;
        }

        if (page.video) {
            mediaHTML += `<div class="page-media"><video controls src="${page.video}"></video></div>`;
        }

        if (page.audio) {
            mediaHTML += `<div class="page-media"><audio controls src="${page.audio}"></audio></div>`;
        }

        if (page.narration) {
            mediaHTML += `<div class="page-media"><audio controls src="${page.narration}"><source src="${page.narration}" type="audio/mpeg"></audio></div>`;
        }

        pageDiv.innerHTML = `
            <div class="page-content-wrapper">
                ${mediaHTML}
                <div class="page-text">${this.formatText(page.content)}</div>
                <div class="page-number">${index + 1}</div>
            </div>
        `;

        return pageDiv;
    }

    formatText(text) {
        return text.split('\n').map(line => `<p>${line || '&nbsp;'}</p>`).join('');
    }

    renderEditor() {
        const page = this.pages[this.currentEditingPageIndex];
        document.getElementById('editing-page-num').textContent = this.currentEditingPageIndex + 1;
        document.getElementById('page-content').value = page.content;

        // Render media preview
        const mediaPreview = document.getElementById('media-preview');
        mediaPreview.innerHTML = '';

        if (page.image) {
            mediaPreview.innerHTML += `
                <div class="media-item">
                    <img src="${page.image}" alt="Page image">
                    <button class="remove-media" onclick="app.removeMedia('image')">Remove</button>
                </div>
            `;
        }

        if (page.video) {
            mediaPreview.innerHTML += `
                <div class="media-item">
                    <video controls src="${page.video}"></video>
                    <button class="remove-media" onclick="app.removeMedia('video')">Remove</button>
                </div>
            `;
        }

        if (page.audio) {
            mediaPreview.innerHTML += `
                <div class="media-item">
                    <audio controls src="${page.audio}"></audio>
                    <button class="remove-media" onclick="app.removeMedia('audio')">Remove</button>
                </div>
            `;
        }

        // Render narration preview
        const narrationPreview = document.getElementById('narration-preview');
        narrationPreview.innerHTML = '';

        if (page.narration) {
            narrationPreview.innerHTML = `
                <audio controls src="${page.narration}"></audio>
                <button class="btn btn-danger" onclick="app.removeMedia('narration')">Remove Narration</button>
            `;
        } else if (page.narrationType === 'tts') {
            narrationPreview.innerHTML = '<p>TTS narration enabled (preview by clicking Preview button)</p>';
        }

        // Update narration type radio
        document.querySelector(`input[name="narration-type"][value="${page.narrationType}"]`).checked = true;
        this.handleNarrationTypeChange({ target: { value: page.narrationType } });
    }

    removeMedia(type) {
        this.pages[this.currentEditingPageIndex][type] = null;
        if (type === 'narration') {
            this.pages[this.currentEditingPageIndex].narrationType = 'none';
        }
        this.render();
    }

    // Export functions
    exportAsHTML() {
        const html = this.generateHTMLExport();
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ebook.html';
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('eBook exported as HTML!');
    }

    generateHTMLExport() {
        const pagesHTML = this.pages.map((page, index) => {
            let mediaHTML = '';
            if (page.image) mediaHTML += `<img src="${page.image}" style="max-width: 100%; margin: 20px 0;">`;
            if (page.video) mediaHTML += `<video controls src="${page.video}" style="width: 100%; margin: 20px 0;"></video>`;
            if (page.audio) mediaHTML += `<audio controls src="${page.audio}" style="width: 100%; margin: 20px 0;"></audio>`;
            if (page.narration) mediaHTML += `<audio controls src="${page.narration}" style="width: 100%; margin: 20px 0;"></audio>`;

            return `
                <div class="page" style="page-break-after: always; padding: 40px; min-height: 100vh; font-family: ${this.globalFontFamily}; font-size: ${this.globalFontSize}px; line-height: ${this.globalLineHeight};">
                    ${mediaHTML}
                    <div>${this.formatText(page.content)}</div>
                    <div style="text-align: center; margin-top: 40px; color: #999;">Page ${index + 1}</div>
                </div>
            `;
        }).join('');

        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>eBook</title>
    <style>
        body { margin: 0; padding: 0; font-family: ${this.globalFontFamily}; }
        p { margin: 10px 0; }
    </style>
</head>
<body>
    ${pagesHTML}
</body>
</html>
        `;
    }

    saveProject() {
        const projectData = {
            pages: this.pages,
            settings: {
                fontFamily: this.globalFontFamily,
                fontSize: this.globalFontSize,
                lineHeight: this.globalLineHeight
            }
        };

        const blob = new Blob([JSON.stringify(projectData)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ebook-project.json';
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Project saved!');
    }

    // UI helpers
    showLoading() {
        document.getElementById('loading-modal').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loading-modal').classList.add('hidden');
    }

    showToast(message) {
        // Simple toast implementation
        const toast = document.createElement('div');
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 2000;
            animation: slideIn 0.3s ease;
        `;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Initialize app
const app = new EBookBuilder();

// Set PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
