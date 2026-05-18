document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const gridRowsInput = document.getElementById('grid-rows');
    const gridColsInput = document.getElementById('grid-cols');
    const generateGridBtn = document.getElementById('generate-grid-btn');
    const clearGridBtn = document.getElementById('clear-grid-btn');
    const patternGrid = document.getElementById('pattern-grid');
    const codeEditor = document.getElementById('code-editor');
    const newPatternBtn = document.getElementById('new-pattern-btn');
    const savePatternBtn = document.getElementById('save-pattern-btn');
    const savedList = document.getElementById('saved-list');

    // State
    let currentRows = 5;
    let currentCols = 5;
    let gridData = []; // string array
    let currentPatternId = null;
    let savedPatterns = JSON.parse(localStorage.getItem('dsaPatternStudio')) || [];

    // Initialize
    initGrid(currentRows, currentCols);
    renderSavedList();

    // Event Listeners
    generateGridBtn.addEventListener('click', () => {
        const r = parseInt(gridRowsInput.value);
        const c = parseInt(gridColsInput.value);
        if (r > 0 && r <= 20 && c > 0 && c <= 20) {
            initGrid(r, c);
        } else {
            alert('Rows and cols must be between 1 and 20');
        }
    });

    clearGridBtn.addEventListener('click', () => {
        gridData.fill('');
        renderGrid();
    });

    newPatternBtn.addEventListener('click', () => {
        currentPatternId = null;
        codeEditor.value = '';
        gridData.fill('');
        renderGrid();
    });

    savePatternBtn.addEventListener('click', () => {
        const newPattern = {
            id: currentPatternId || Date.now().toString(),
            rows: currentRows,
            cols: currentCols,
            data: [...gridData],
            code: codeEditor.value,
            date: new Date().toLocaleDateString()
        };

        if (currentPatternId) {
            // Update existing
            const index = savedPatterns.findIndex(p => p.id === currentPatternId);
            if (index !== -1) {
                savedPatterns[index] = newPattern;
            }
        } else {
            // Add new
            savedPatterns.push(newPattern);
            currentPatternId = newPattern.id; // Now editing this saved pattern
        }

        saveToLocalStorage();
        renderSavedList();
    });

    // Functions
    function initGrid(rows, cols, presetData) {
        currentRows = rows;
        currentCols = cols;
        gridRowsInput.value = rows;
        gridColsInput.value = cols;
        
        const totalCells = rows * cols;
        if (presetData && presetData.length === totalCells) {
            gridData = [...presetData];
        } else {
            gridData = Array(totalCells).fill('');
        }
        
        renderGrid();
    }

    function renderGrid() {
        patternGrid.style.gridTemplateColumns = `repeat(${currentCols}, 1fr)`;
        patternGrid.innerHTML = '';
        
        for (let i = 0; i < gridData.length; i++) {
            // Backward compatibility
            if (gridData[i] === true) gridData[i] = '*';
            if (gridData[i] === false) gridData[i] = '';

            const cell = document.createElement('input');
            cell.type = 'text';
            cell.maxLength = 1;
            cell.className = `grid-cell ${gridData[i] ? 'active' : ''}`;
            cell.value = gridData[i];
            
            cell.addEventListener('input', (e) => {
                gridData[i] = e.target.value;
                if (gridData[i]) {
                    cell.classList.add('active');
                } else {
                    cell.classList.remove('active');
                }
            });

            patternGrid.appendChild(cell);
        }
    }

    function saveToLocalStorage() {
        localStorage.setItem('dsaPatternStudio', JSON.stringify(savedPatterns));
    }

    function deletePattern(id) {
        savedPatterns = savedPatterns.filter(p => p.id !== id);
        saveToLocalStorage();
        if (currentPatternId === id) {
            currentPatternId = null;
            codeEditor.value = '';
            gridData.fill('');
            renderGrid();
        }
        renderSavedList();
    }

    function loadPattern(pattern) {
        currentPatternId = pattern.id;
        codeEditor.value = pattern.code || '';
        initGrid(pattern.rows, pattern.cols, pattern.data);
    }

    function renderSavedList() {
        savedList.innerHTML = '';
        if (savedPatterns.length === 0) {
            savedList.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">No saved patterns yet.</p>';
            return;
        }

        savedPatterns.forEach(pattern => {
            const card = document.createElement('div');
            card.className = 'saved-pattern-card';
            
            // Mini preview
            const preview = document.createElement('div');
            preview.className = 'saved-preview';
            preview.style.gridTemplateColumns = `repeat(${pattern.cols}, 1fr)`;
            
            pattern.data.forEach(val => {
                // Backward compatibility
                if (val === true) val = '*';
                if (val === false) val = '';

                const pCell = document.createElement('div');
                pCell.className = `preview-cell ${val ? 'active' : ''}`;
                pCell.textContent = val;
                preview.appendChild(pCell);
            });

            // Info
            const info = document.createElement('div');
            info.className = 'saved-info';
            info.innerHTML = `
                <h4>Pattern ${pattern.rows}x${pattern.cols}</h4>
                <p>Saved: ${pattern.date}</p>
            `;

            // Delete
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-btn';
            delBtn.innerHTML = '×';
            delBtn.title = "Delete Pattern";
            delBtn.onclick = (e) => {
                e.stopPropagation();
                if(confirm("Are you sure you want to delete this pattern?")) {
                    deletePattern(pattern.id);
                }
            };

            card.appendChild(preview);
            card.appendChild(info);
            card.appendChild(delBtn);

            card.addEventListener('click', () => loadPattern(pattern));

            savedList.appendChild(card);
        });
    }
});
