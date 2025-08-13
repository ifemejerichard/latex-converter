// Global variables
let currentLatexContent = '';
let currentFileName = '';
let mathFields = [];

// DOM elements
const bucketNameInput = document.getElementById('bucketName');
const fileNameInput = document.getElementById('fileName');
const loadFileBtn = document.getElementById('loadFileBtn');
const statusMessage = document.getElementById('statusMessage');
const editorSection = document.querySelector('.editor-section');
const currentFileNameSpan = document.getElementById('currentFileName');
const rawLatexEditor = document.getElementById('rawLatexEditor');
const mathEditor = document.getElementById('mathEditor');
const renderedPreview = document.getElementById('renderedPreview');
const toggleRawBtn = document.getElementById('toggleRawBtn');
const rawLatexContainer = document.getElementById('rawLatexContainer');
const saveBtn = document.getElementById('saveBtn');
const exportBtn = document.getElementById('exportBtn');
const debugBtn = document.getElementById('debugBtn');

// Event listeners
document.addEventListener('DOMContentLoaded', initializeApp);
loadFileBtn.addEventListener('click', loadLatexFile);
toggleRawBtn.addEventListener('click', toggleRawLatex);
saveBtn.addEventListener('click', saveChanges);
exportBtn.addEventListener('click', exportLatex);
debugBtn.addEventListener('click', debugContentParsing);
rawLatexEditor.addEventListener('input', onRawLatexChange);

// Initialize the application
function initializeApp() {
    console.log('LaTeX Converter initialized');
    
    // Debug: Check if all DOM elements are found
    console.log('DOM Elements Check:');
    console.log('bucketNameInput:', bucketNameInput);
    console.log('fileNameInput:', fileNameInput);
    console.log('loadFileBtn:', loadFileBtn);
    console.log('statusMessage:', statusMessage);
    console.log('editorSection:', editorSection);
    
    // Check if event listener is attached
    if (loadFileBtn) {
        console.log('Load file button found, event listener should be attached');
        // Add a direct click test
        loadFileBtn.onclick = function() {
            console.log('Button clicked via onclick');
            loadLatexFile();
        };
    } else {
        console.error('Load file button not found!');
    }
    
    showStatus('Ready to load LaTeX files from GCP bucket', 'info');
    
    // Add a test button for debugging
    addTestButton();
}

// Add test button for debugging
function addTestButton() {
    const testBtn = document.createElement('button');
    testBtn.textContent = 'Load Test LaTeX';
    testBtn.className = 'btn btn-outline btn-small';
    testBtn.style.marginLeft = '10px';
    testBtn.addEventListener('click', loadTestLatex);
    
    const serverTestBtn = document.createElement('button');
    serverTestBtn.textContent = 'Test Server';
    serverTestBtn.className = 'btn btn-outline btn-small';
    serverTestBtn.style.marginLeft = '10px';
    serverTestBtn.addEventListener('click', testServerConnection);
    
    // Add after the load file button
    loadFileBtn.parentNode.insertBefore(testBtn, loadFileBtn.nextSibling);
    loadFileBtn.parentNode.insertBefore(serverTestBtn, testBtn.nextSibling);
}

// Load test LaTeX content for debugging
function loadTestLatex() {
    console.log('Loading test LaTeX content...');
    
    const testContent = `\\documentclass{article}
\\usepackage{amsmath}
\\usepackage{mhchem}

\\title{Physics and Chemistry Test}
\\author{Test Author}
\\date{}

\\begin{document}

\\maketitle

\\section*{Physics Problem}

\\subsection*{Calculate the voltage across a $3\\Omega$ resistor.}

Given: Current $I = 2\\,\\text{A}$

\\subsubsection*{Solution}
Using Ohm's law:
\\begin{itemize}
    \\item \\[ V = I \\times R \\quad\\text{[1 Mark]} \\]
    \\item \\[ V = 2\\,\\text{A} \\times 3\\,\\Omega = 6\\,\\text{V} \\quad\\text{[1 Mark]} \\]
\\end{itemize}

\\section*{Chemistry Examples}

\\subsection*{Chemical Equations}

Water formation: \\[ \\ce{2H2 + O2 -> 2H2O} \\]

Combustion of methane: \\[ \\ce{CH4 + 2O2 -> CO2 + 2H2O} \\]

Ionic equation: \\[ \\ce{Ag+ + Cl- -> AgCl v} \\]

\\subsection*{Chemical Formulas}

Sulfuric acid: $\\ce{H2SO4}$

Calcium carbonate: $\\ce{CaCO3}$

Hydrated copper sulfate: $\\ce{CuSO4 * 5H2O}$

\\end{document}`;

    currentLatexContent = testContent;
    currentFileName = 'test_physics_chemistry.tex';
    
    // Update UI
    currentFileNameSpan.textContent = currentFileName;
    rawLatexEditor.value = currentLatexContent;
    
    // Process and display the LaTeX content
    processLatexContent(currentLatexContent);
    
    // Show editor section
    editorSection.style.display = 'block';
    showStatus('Test LaTeX content with chemistry loaded successfully!', 'success');
}

// Load LaTeX file from GCP bucket
async function loadLatexFile() {
    console.log('Load LaTeX file button clicked');
    
    const bucketName = bucketNameInput.value.trim();
    const fileName = fileNameInput.value.trim();

    console.log('Bucket name:', bucketName);
    console.log('File name:', fileName);

    if (!bucketName || !fileName) {
        showStatus('Please enter both bucket name and file path', 'error');
        return;
    }

    // Show loading state
    setLoadingState(true);
    showStatus('Loading file from GCP bucket...', 'info');

    try {
        console.log('Making fetch request to /api/fetch-latex');
        
        const response = await fetch('/api/fetch-latex', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                bucketName: bucketName,
                fileName: fileName
            })
        });

        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);

        if (data.success) {
            currentLatexContent = data.content;
            currentFileName = data.fileName;
            
            // Update UI
            currentFileNameSpan.textContent = currentFileName;
            rawLatexEditor.value = currentLatexContent;
            
            // Process and display the LaTeX content
            processLatexContent(currentLatexContent);
            
            // Show editor section
            editorSection.style.display = 'block';
            showStatus(`Successfully loaded: ${currentFileName}`, 'success');
            
        } else {
            showStatus(`Error: ${data.error}`, 'error');
        }

    } catch (error) {
        console.error('Error loading file:', error);
        showStatus('Failed to connect to server. Please check your connection.', 'error');
    } finally {
        setLoadingState(false);
    }
}

// Process LaTeX content and create interactive elements
function processLatexContent(latexContent) {
    console.log('Processing LaTeX content...');
    
    // Clear previous content
    mathEditor.innerHTML = '';
    mathFields = [];

    // Split content into text and math sections
    const sections = parseLatexContent(latexContent);
    console.log('Sections to process:', sections.length);
    
    if (sections.length === 0) {
        console.warn('No sections found! Creating a single text section with all content.');
        // Fallback: create a single text section with all content
        createTextSection(latexContent, 0);
    } else {
        sections.forEach((section, index) => {
            console.log(`Creating section ${index + 1}/${sections.length} (${section.type})`);
            if (section.type === 'math') {
                createMathField(section.content, index);
            } else {
                createTextSection(section.content, index);
            }
        });
    }

    // Update preview
    updatePreview();
    console.log('LaTeX processing complete. Created', sections.length, 'sections.');
}

// Parse LaTeX content into sections
function parseLatexContent(content) {
    console.log('Parsing LaTeX content, length:', content.length);
    const sections = [];
    
    // First, protect both types of inline math expressions from global replacements
    const inlineMathPlaceholders = [];
    let protectedContent = content
        // Protect \(...\) inline math
        .replace(/\\\(([^)]+)\\\)/g, (match, mathContent) => {
            const placeholder = `__INLINE_MATH_${inlineMathPlaceholders.length}__`;
            inlineMathPlaceholders.push(mathContent);
            return placeholder;
        })
        // Protect $...$ inline math
        .replace(/\$([^$]+)\$/g, (match, mathContent) => {
            const placeholder = `__INLINE_MATH_${inlineMathPlaceholders.length}__`;
            inlineMathPlaceholders.push(mathContent);
            return placeholder;
        });
    
    // Remove LaTeX document structure commands and convert to HTML
    let cleanContent = protectedContent
        .replace(/\\documentclass\{[^}]*\}/g, '')
        .replace(/\\usepackage\{[^}]*\}/g, '') // This will handle \usepackage{mhchem}
        .replace(/\\title\{([^}]*)\}/g, '<h1 class="document-title">$1</h1>')
        .replace(/\\author\{([^}]*)\}/g, '<p class="document-author"><strong>Author:</strong> $1</p>')
        .replace(/\\date\{([^}]*)\}/g, '<p class="document-date"><strong>Date:</strong> $1</p>')
        .replace(/\\maketitle/g, '')
        .replace(/\\begin\{document\}/g, '')
        .replace(/\\end\{document\}/g, '')
        .replace(/\\section\*?\{([^}]*)\}/g, '<h2 class="section-title">$1</h2>')
        .replace(/\\subsection\*?\{([^}]*)\}/g, '<h3 class="subsection-title">$1</h3>')
        .replace(/\\subsubsection\*?\{([^}]*)\}/g, '<h4 class="subsubsection-title">$1</h4>')
        .replace(/\\paragraph\*?\{([^}]*)\}/g, '<h5 class="paragraph-title">$1</h5>')
        .replace(/\\textbf\{([^}]*)\}/g, '<strong>$1</strong>')
        .replace(/\\textit\{([^}]*)\}/g, '<em>$1</em>')
        .replace(/\\text\{([^}]*)\}/g, '$1') // Handle \text{} outside of math mode
        .replace(/\\newline/g, '<br>')
        // Handle center environment
        .replace(/\\begin\{center\}/g, '<div class="text-center">')
        .replace(/\\end\{center\}/g, '</div>')
        // Handle chemistry environments (preserve them for MathJax)
        // Note: We don't remove \ce{}, \cee{}, etc. as they should be processed by MathJax mhchem
        .replace(/\\\\/g, '<br>') // line break
        .trim();

    // Restore inline math expressions with their original LaTeX commands
    cleanContent = cleanContent.replace(/__INLINE_MATH_(\d+)__/g, (match, index) => {
        return `$${inlineMathPlaceholders[index]}$`;
    });

    console.log('Clean content length:', cleanContent.length);

    const lines = cleanContent.split('\n');
    let currentSection = { type: 'text', content: '' };
    let inMathMode = false;
    let inItemize = false;
    let mathBuffer = '';
    let lineCount = 0;

    for (let line of lines) {
        lineCount++;
        const originalLine = line;
        line = line.trim();
        
        // Don't skip empty lines completely - they might be important for formatting
        if (!line) {
            if (currentSection.content && !inMathMode) {
                currentSection.content += '\n';
            } else if (inMathMode) {
                mathBuffer += '\n';
            }
            continue;
        }

        // Handle itemize environment
        if (line.includes('\\begin{itemize}')) {
            inItemize = true;
            if (currentSection.content.trim()) {
                currentSection.content += '<ul>';
            } else {
                currentSection.content = '<ul>';
            }
            continue;
        } else if (line.includes('\\end{itemize}')) {
            inItemize = false;
            currentSection.content += '</ul>';
            continue;
        } else if (line.includes('\\item') && inItemize) {
            const itemContent = line.replace(/\\item\s*/, '');
            currentSection.content += `<li>${itemContent}</li>`;
            continue;
        }

        // Check for display math environments - be more specific with regex
        if (line.match(/\\begin\{(equation|align|gather)\}/) || line.match(/^\s*\\\[\s*$/)) {
            // Save current text section if it has content
            if (currentSection.content.trim()) {
                sections.push({ ...currentSection });
                console.log('Added text section:', sections.length, 'content length:', currentSection.content.length);
                currentSection = { type: 'text', content: '' };
            }
            
            inMathMode = true;
            mathBuffer = line;
            
        } else if (line.match(/\\end\{(equation|align|gather)\}/) || line.match(/^\s*\\\]\s*$/)) {
            mathBuffer += '\n' + line;
            sections.push({ type: 'math', content: mathBuffer });
            console.log('Added math section:', sections.length, 'content:', mathBuffer.substring(0, 50) + '...');
            inMathMode = false;
            mathBuffer = '';
            
        } else if (line.match(/^\s*\$\$.*\$\$\s*$/)) {
            // Display math on single line
            if (currentSection.content.trim()) {
                sections.push({ ...currentSection });
                console.log('Added text section before single-line math:', sections.length);
                currentSection = { type: 'text', content: '' };
            }
            sections.push({ type: 'math', content: line });
            console.log('Added single-line math section:', sections.length);
            
        } else if (line.match(/^\s*\\\[\s*$/)) {
            // Display math start
            if (currentSection.content.trim()) {
                sections.push({ ...currentSection });
                console.log('Added text section before display math:', sections.length);
                currentSection = { type: 'text', content: '' };
            }
            inMathMode = true;
            mathBuffer = line;
            
        } else if (inMathMode) {
            mathBuffer += '\n' + line;
            
        } else {
            // Regular text content - preserve all content
            if (currentSection.content) {
                currentSection.content += '\n' + line;
            } else {
                currentSection.content = line;
            }
        }
    }

    // IMPORTANT: Add final section if it has content
    if (currentSection.content.trim()) {
        sections.push({ ...currentSection });
        console.log('Added final text section:', sections.length, 'content length:', currentSection.content.length);
    }
    
    // IMPORTANT: Add final math section if we're still in math mode
    if (inMathMode && mathBuffer.trim()) {
        sections.push({ type: 'math', content: mathBuffer });
        console.log('Added final math section:', sections.length);
    }

    console.log('Total sections created:', sections.length);
    console.log('Processed lines:', lineCount);
    
    // Debug: log each section
    sections.forEach((section, index) => {
        console.log(`Section ${index + 1} (${section.type}):`, section.content.substring(0, 100) + '...');
    });

    return sections;
}

// Create a MathLive field for math content
function createMathField(mathContent, index) {
    const container = document.createElement('div');
    container.className = 'math-field-container';
    
    const label = document.createElement('label');
    label.textContent = `Math Expression ${index + 1}:`;
    label.className = 'math-field-label';
    
    const mathField = document.createElement('math-field');
    mathField.id = `math-field-${index}`;
    
    // Clean up the math content
    let cleanContent = mathContent
        .replace(/\\begin{equation}/g, '')
        .replace(/\\end{equation}/g, '')
        .replace(/\\begin{align}/g, '')
        .replace(/\\end{align}/g, '')
        .replace(/\\\[/g, '')
        .replace(/\\\]/g, '')
        .replace(/\$\$/g, '')
        .replace(/\$/g, '')
        .trim();
    
    mathField.value = cleanContent;
    
    // Add event listener for changes
    mathField.addEventListener('input', () => {
        updatePreview();
    });
    
    container.appendChild(label);
    container.appendChild(mathField);
    mathEditor.appendChild(container);
    
    mathFields.push({
        element: mathField,
        originalContent: mathContent,
        index: index
    });
}

// Create a text section
function createTextSection(textContent, index) {
    if (!textContent.trim()) return;
    
    const container = document.createElement('div');
    container.className = 'text-section-container';
    
    const label = document.createElement('label');
    label.textContent = `Text Section ${index + 1}:`;
    label.className = 'text-section-label';
    
    const textarea = document.createElement('textarea');
    textarea.id = `text-section-${index}`;
    textarea.className = 'text-section-editor';
    textarea.value = textContent;
    
    // Calculate appropriate height based on content
    const lineCount = Math.max(3, textContent.split('\n').length);
    textarea.rows = Math.min(lineCount, 15); // Cap at 15 rows
    
    // Add event listener for changes
    textarea.addEventListener('input', () => {
        updatePreview();
        // Auto-resize textarea
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
    });
    
    container.appendChild(label);
    container.appendChild(textarea);
    mathEditor.appendChild(container);
    
    // Initial resize
    setTimeout(() => {
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
    }, 0);
}

// Update the rendered preview
function updatePreview() {
    let previewContent = '';
    
    // Get all sections in order
    const containers = mathEditor.querySelectorAll('.math-field-container, .text-section-container');
    
    containers.forEach(container => {
        if (container.classList.contains('math-field-container')) {
            const mathField = container.querySelector('math-field');
            if (mathField && mathField.value) {
                previewContent += `<div class="math-expression">$$${mathField.value}$$</div>`;
            }
        } else {
            const textarea = container.querySelector('textarea');
            if (textarea && textarea.value.trim()) {
                // Process text content to handle inline math and formatting
                let textContent = textarea.value;
                
                // Handle inline math - preserve LaTeX commands within $...$
                textContent = textContent.replace(/\$([^$]+)\$/g, '<span class="inline-math">$$$1$$</span>');
                
                // Convert line breaks to HTML
                textContent = textContent.replace(/\n/g, '<br>');
                
                previewContent += `<div class="text-content">${textContent}</div>`;
            }
        }
    });
    
    renderedPreview.innerHTML = previewContent;
    
    // Use MathJax for rendering which properly handles \, and \text{} commands
    if (window.MathJax) {
        MathJax.typesetPromise([renderedPreview]).catch((err) => {
            console.warn('MathJax rendering error:', err);
        });
    } else if (window.katex) {
        // Render KaTeX if available
        const mathElements = renderedPreview.querySelectorAll('.math-expression, .inline-math');
        mathElements.forEach(el => {
            const mathText = el.textContent.replace(/\$\$/g, '').replace(/\$/g, '');
            try {
                katex.render(mathText, el, { 
                    displayMode: el.classList.contains('math-expression'),
                    throwOnError: false // Don't throw errors, just show the original text
                });
            } catch (e) {
                console.warn('KaTeX rendering failed:', e);
                // Keep original content if rendering fails
            }
        });
    } else {
        // Fallback: Use MathLive's static rendering
        if (window.MathLive && window.MathLive.renderMathInDocument) {
            window.MathLive.renderMathInDocument();
        }
    }
}

// Toggle raw LaTeX view
function toggleRawLatex() {
    const isVisible = rawLatexContainer.style.display !== 'none';
    const toggleIcon = toggleRawBtn.querySelector('.toggle-icon');
    const toggleText = toggleRawBtn.querySelector('span:first-child');
    
    if (isVisible) {
        rawLatexContainer.style.display = 'none';
        toggleText.textContent = 'Show Raw LaTeX';
        toggleIcon.classList.remove('rotated');
    } else {
        rawLatexContainer.style.display = 'block';
        toggleText.textContent = 'Hide Raw LaTeX';
        toggleIcon.classList.add('rotated');
    }
}

// Handle raw LaTeX changes
function onRawLatexChange() {
    currentLatexContent = rawLatexEditor.value;
    // Re-process the content when raw LaTeX is edited
    processLatexContent(currentLatexContent);
}

// Save changes back to GCP bucket
async function saveChanges() {
    if (!currentFileName) {
        showStatus('No file loaded to save', 'error');
        return;
    }

    const bucketName = bucketNameInput.value.trim();
    
    // Reconstruct LaTeX content from current state
    const updatedContent = reconstructLatexContent();
    
    try {
        showStatus('Saving changes...', 'info');
        
        const response = await fetch('/api/save-latex', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                bucketName: bucketName,
                fileName: currentFileName,
                content: updatedContent
            })
        });

        const data = await response.json();

        if (data.success) {
            showStatus('Changes saved successfully!', 'success');
            currentLatexContent = updatedContent;
            rawLatexEditor.value = updatedContent;
        } else {
            showStatus(`Error saving: ${data.error}`, 'error');
        }

    } catch (error) {
        console.error('Error saving file:', error);
        showStatus('Failed to save changes', 'error');
    }
}

// Reconstruct LaTeX content from current editor state
function reconstructLatexContent() {
    let content = '';
    const containers = mathEditor.querySelectorAll('.math-field-container, .text-section-container');
    
    containers.forEach(container => {
        if (container.classList.contains('math-field-container')) {
            const mathField = container.querySelector('math-field');
            if (mathField && mathField.value) {
                content += `\\begin{equation}\n${mathField.value}\n\\end{equation}\n\n`;
            }
        } else {
            const textarea = container.querySelector('textarea');
            if (textarea && textarea.value.trim()) {
                content += textarea.value + '\n\n';
            }
        }
    });
    
    return content.trim();
}

// Export LaTeX content
function exportLatex() {
    const content = reconstructLatexContent();
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFileName || 'exported.tex';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showStatus('LaTeX file exported successfully!', 'success');
}

// Utility functions
function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
    statusMessage.style.display = 'block';
    
    // Auto-hide success and info messages after 5 seconds
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 5000);
    }
}

function setLoadingState(isLoading) {
    const btnText = loadFileBtn.querySelector('.btn-text');
    const loader = loadFileBtn.querySelector('.loader');
    
    if (isLoading) {
        btnText.style.display = 'none';
        loader.style.display = 'inline-block';
        loadFileBtn.disabled = true;
    } else {
        btnText.style.display = 'inline';
        loader.style.display = 'none';
        loadFileBtn.disabled = false;
    }
}

// Debug function to check content parsing
function debugContentParsing() {
    console.log('=== DEBUG INFO ===');
    console.log('Current LaTeX content length:', currentLatexContent.length);
    console.log('Raw LaTeX editor content length:', rawLatexEditor.value.length);
    console.log('Number of math fields:', mathFields.length);
    
    const textSections = document.querySelectorAll('.text-section-container');
    console.log('Number of text sections:', textSections.length);
    
    const mathSections = document.querySelectorAll('.math-field-container');
    console.log('Number of math sections:', mathSections.length);
    
    // Show last few lines of content
    const lines = currentLatexContent.split('\n');
    console.log('Last 10 lines of content:');
    lines.slice(-10).forEach((line, index) => {
        console.log(`${lines.length - 10 + index + 1}: ${line}`);
    });
    
    console.log('=== END DEBUG ===');
}

// Add debug button functionality (call this from browser console if needed)
window.debugContentParsing = debugContentParsing;

// Test server connection
async function testServerConnection() {
    console.log('Testing server connection...');
    showStatus('Testing server connection...', 'info');
    
    try {
        const response = await fetch('/api/test');
        const data = await response.json();
        console.log('Server test response:', data);
        
        if (data.success) {
            showStatus(`Server is working! ${data.message}`, 'success');
        } else {
            showStatus('Server test failed', 'error');
        }
    } catch (error) {
        console.error('Server test error:', error);
        showStatus('Failed to connect to server', 'error');
    }
}
