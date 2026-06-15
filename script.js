document.addEventListener('DOMContentLoaded', () => {

    // --- ELEMENT SELECTORS ---
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menuToggle');
    const closeSidebar = document.getElementById('closeSidebar');
    const menuItems = document.querySelectorAll('.menu-item');
    const tabContents = document.querySelectorAll('.tab-content');
    const toastContainer = document.getElementById('toast-container');

    // --- MOBILE SIDEBAR NAVIGATION ---
    menuToggle.addEventListener('click', () => sidebar.classList.add('open'));
    closeSidebar.addEventListener('click', () => sidebar.classList.remove('open'));

    // --- SINGLE PAGE NAVIGATION (TABS) ---
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active status from everywhere
            menuItems.forEach(i => i.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Activate current item and tab
            item.classList.add('active');
            const tabId = item.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');

            // Autoclose sidebar on mobile view
            if(window.innerWidth <= 768) {
                sidebar.classList.remove('open');
            }
        });
    });

    // --- REALTIME SLIDER VALUE SYNC ---
    const sliders = [
        { id: 'aimbot-fov', valId: 'fov-val', suffix: '°' },
        { id: 'aimbot-smooth', valId: 'smooth-val', suffix: '%' },
        { id: 'visual-damage', valId: 'damage-val', suffix: 'x' },
        { id: 'sens-general', valId: 'sens-general-val', suffix: '' },
        { id: 'sens-reddot', valId: 'sens-reddot-val', suffix: '' },
        { id: 'sens-2x', valId: 'sens-2x-val', suffix: '' },
        { id: 'sens-4x', valId: 'sens-4x-val', suffix: '' },
        { id: 'sens-awm', valId: 'sens-awm-val', suffix: '' },
        { id: 'sens-look', valId: 'sens-look-val', suffix: '' }
    ];

    sliders.forEach(sliderInfo => {
        const sliderEl = document.getElementById(sliderInfo.id);
        const valEl = document.getElementById(sliderInfo.valId);
        
        if(sliderEl && valEl) {
            sliderEl.addEventListener('input', (e) => {
                valEl.textContent = e.target.value + sliderInfo.suffix;
            });
        }
    });

    // --- TOAST NOTIFICATION FUNCTION ---
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = '<i class="fa-solid fa-circle-info"></i>';
        if(type === 'success') icon = '<i class="fa-solid fa-circle-check" style="color: #10b981;"></i>';
        if(type === 'error') icon = '<i class="fa-solid fa-circle-exclamation" style="color: #ef4444;"></i>';

        toast.innerHTML = `${icon} <span>${message}</span>`;
        toastContainer.appendChild(toast);

        // Auto remove toast after 3 seconds
        setTimeout(() => {
            toast.classList.add('fade-out');
            toast.addEventListener('animationend', () => toast.remove());
        }, 3000);
    }

    // --- LOCALSTORAGE STORAGE LOGIC ---
    const configSlotSelect = document.getElementById('config-slot');
    const btnSave = document.getElementById('btn-save');
    const btnLoad = document.getElementById('btn-load');
    const btnReset = document.getElementById('btn-reset');

    // List of input IDs to track inside config
    const configInputs = [
        'aimbot-enable', 'aimbot-lock', 'aimbot-headshot', 'aimbot-fov', 'aimbot-smooth', 'aimbot-position',
        'visual-recoil', 'visual-spread', 'visual-qreload', 'visual-freload', 'visual-hdamage', 'visual-damage',
        'esp-box', 'esp-line', 'esp-health', 'esp-name', 'esp-distance', 'esp-skeleton', 'esp-color',
        'misc-run', 'misc-jump', 'misc-crouch', 'misc-heal', 'misc-pickup', 'misc-vfly',
        'sens-general', 'sens-reddot', 'sens-2x', 'sens-4x', 'sens-awm', 'sens-look', 'settings-lang'
    ];

    // SAVE CONFIG
    btnSave.addEventListener('click', () => {
        const activeSlot = configSlotSelect.value;
        const configData = {};

        configInputs.forEach(id => {
            const el = document.getElementById(id);
            if(el) {
                if(el.type === 'checkbox') {
                    configData[id] = el.checked;
                } else {
                    configData[id] = el.value;
                }
            }
        });

        localStorage.setItem(`brii_config_${activeSlot}`, JSON.stringify(configData));
        showToast(`Configuration saved successfully to ${activeSlot.toUpperCase().replace('-', ' ')}!`, 'success');
    });

    // LOAD CONFIG
    btnLoad.addEventListener('click', () => {
        const activeSlot = configSlotSelect.value;
        const savedData = localStorage.getItem(`brii_config_${activeSlot}`);

        if(!savedData) {
            showToast(`No configuration found inside ${activeSlot.toUpperCase().replace('-', ' ')}!`, 'error');
            return;
        }

        const configData = JSON.parse(savedData);
        configInputs.forEach(id => {
            const el = document.getElementById(id);
            if(el && configData[id] !== undefined) {
                if(el.type === 'checkbox') {
                    el.checked = configData[id];
                } else {
                    el.value = configData[id];
                }
                // Trigger input event manually to fix visual label mismatch
                el.dispatchEvent(new Event('input'));
            }
        });

        showToast(`Configuration loaded dynamically from ${activeSlot.toUpperCase().replace('-', ' ')}!`, 'success');
    });

    // RESET CONFIG
    btnReset.addEventListener('click', () => {
        // Reset element defaults
        configInputs.forEach(id => {
            const el = document.getElementById(id);
            if(el) {
                if(el.type === 'checkbox') {
                    el.checked = false;
                } else if (el.type === 'range') {
                    // Set to midpoint dynamically
                    el.value = (parseInt(el.max) + parseInt(el.min)) / 2;
                } else if (el.id === 'esp-color' || el.id === 'settings-theme') {
                    el.value = '#a855f7';
                } else if (el.tagName === 'SELECT') {
                    el.selectedIndex = 0;
                }
                el.dispatchEvent(new Event('input'));
            }
        });

        showToast("Current panel settings cleared to system default values.", 'info');
    });
});