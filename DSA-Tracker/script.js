document.addEventListener('DOMContentLoaded', () => {
    if (typeof dsaData === 'undefined') {
        alert("data.js not found!");
        return;
    }

    const accordionContainer = document.getElementById('main-accordion');
    const overallProgressBar = document.getElementById('overall-progress-bar');
    const overallProgressText = document.getElementById('overall-progress-text');

    let progressData = JSON.parse(localStorage.getItem('dsaTrackerProgress')) || {};
    let totalQuestions = 0;
    let totalSolved = 0;

    let mainModules = dsaData;
    if (dsaData.length === 1 && dsaData[0].type === 'folder' && dsaData[0].children) {
         mainModules = dsaData[0].children;
    }

    function calculateStats() {
        totalQuestions = 0;
        totalSolved = 0;
        
        const countQuestions = (item) => {
            if (item.type === 'link') {
                totalQuestions++;
                if (progressData[item.url]) {
                    totalSolved++;
                }
            } else if (item.children) {
                item.children.forEach(countQuestions);
            }
        };
        mainModules.forEach(m => {
            if (m.type === 'folder') m.children.forEach(countQuestions);
        });
    }

    function updateOverallProgress() {
        overallProgressText.textContent = `${totalSolved} / ${totalQuestions} Solved`;
        const percentage = totalQuestions > 0 ? (totalSolved / totalQuestions) * 100 : 0;
        overallProgressBar.style.width = percentage + '%';
    }

    window.toggleDone = function(checkbox, url) {
        const isDone = checkbox.checked;
        const card = checkbox.closest('.question-card');
        if (isDone) {
            card.classList.add('done');
            progressData[url] = true;
        } else {
            card.classList.remove('done');
            delete progressData[url];
        }
        localStorage.setItem('dsaTrackerProgress', JSON.stringify(progressData));
        calculateStats();
        updateOverallProgress();
    };

    function init() {
        calculateStats();
        updateOverallProgress();
        accordionContainer.innerHTML = '';

        mainModules.forEach((module, idx) => {
            if (module.type !== 'folder') return;
            
            const card = document.createElement('div');
            card.className = 'module-card';
            
            // Header
            const header = document.createElement('div');
            header.className = 'module-header';
            header.innerHTML = `
                <div class="module-title">${module.title}</div>
                <div class="module-subtitle">(Click to expand)</div>
            `;
            
            // Content
            const content = document.createElement('div');
            content.className = 'module-content';
            
            // Handle loose links
            const looseLinks = module.children.filter(sub => sub.type === 'link');
            if (looseLinks.length > 0) {
                const subDiv = createSubtopic("General Practice", looseLinks);
                content.appendChild(subDiv);
            }

            // Handle subfolders
            module.children.forEach(sub => {
                if (sub.type === 'folder') {
                    const subDiv = createSubtopic(sub.title, sub.children);
                    content.appendChild(subDiv);
                }
            });

            // Accordion logic for main module
            header.onclick = () => {
                const isOpen = card.classList.contains('open');
                
                // Close all others
                document.querySelectorAll('.module-card').forEach(el => {
                    el.classList.remove('open');
                    el.querySelector('.module-subtitle').textContent = "(Click to expand)";
                });
                
                if (!isOpen) {
                    card.classList.add('open');
                    header.querySelector('.module-subtitle').textContent = "(Click to collapse)";
                }
            };

            card.appendChild(header);
            card.appendChild(content);
            accordionContainer.appendChild(card);
        });
    }

    function createSubtopic(titleText, items) {
        const subDiv = document.createElement('div');
        subDiv.className = 'subtopic collapsed';
        
        const title = document.createElement('h2');
        title.className = 'subtopic-title';
        title.textContent = titleText;
        
        const list = document.createElement('div');
        list.className = 'questions-list';

        const renderLinks = (item) => {
            if (item.type === 'link') {
                const isDone = !!progressData[item.url];
                const qCard = document.createElement('div');
                qCard.className = `question-card ${isDone ? 'done' : ''}`;
                qCard.innerHTML = `
                    <label class="custom-checkbox">
                        <input type="checkbox" ${isDone ? 'checked' : ''} onchange="window.toggleDone(this, '${item.url}')">
                        <span class="checkmark"></span>
                    </label>
                    <div class="question-info">
                        <a href="${item.url}" target="_blank" class="question-title">${item.title}</a>
                    </div>
                `;
                list.appendChild(qCard);
            } else if (item.children) {
                item.children.forEach(renderLinks);
            }
        };
        items.forEach(renderLinks);

        // Subtopic accordion logic
        title.onclick = () => {
            subDiv.classList.toggle('collapsed');
        };

        subDiv.appendChild(title);
        subDiv.appendChild(list);
        return subDiv;
    }

    init();
});
