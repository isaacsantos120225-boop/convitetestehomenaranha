import confetti from 'canvas-confetti';

document.addEventListener('DOMContentLoaded', () => {

    // --- Audio Context and Sound Management ---
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const sounds = {};
    const backgroundMusic = document.getElementById('background-music');
    const musicToggle = document.getElementById('music-toggle');

    // Function to load sounds using WebAudio API
    const loadSound = (name, url) => {
        fetch(url)
            .then(response => response.arrayBuffer())
            .then(buffer => audioContext.decodeAudioData(buffer))
            .then(decodedData => {
                sounds[name] = decodedData;
            });
    };

    // Function to play a loaded sound
    const playSound = (name) => {
        if (sounds[name] && audioContext.state !== 'suspended') {
            const source = audioContext.createBufferSource();
            source.buffer = sounds[name];
            source.connect(audioContext.destination);
            source.start(0);
        }
    };

    // --- Element Selectors ---
    const splashScreen = document.getElementById('splash-screen');
    const invitationContainer = document.getElementById('invitation-container');
    const modalBackdrop = document.getElementById('modal-backdrop');
    
    // Modals
    const confirmModal = document.getElementById('confirm-modal');
    const declineModal = document.getElementById('decline-modal');
    const responseMessageModal = document.getElementById('response-message-modal');
    const adminLoginModal = document.getElementById('admin-login-modal');
    const adminPanel = document.getElementById('admin-panel');

    // Buttons
    const mapButton = document.getElementById('map-button');
    const confirmButton = document.getElementById('confirm-button');
    const declineButton = document.getElementById('decline-button');
    const submitConfirmation = document.getElementById('submit-confirmation');
    const submitDecline = document.getElementById('submit-decline');
    const adminLink = document.getElementById('admin-link');
    const adminLoginButton = document.getElementById('admin-login-button');
    const adminCloseButton = document.getElementById('admin-close-button');
    const printListButton = document.getElementById('print-list-button');
    const exportWhatsappButton = document.getElementById('export-whatsapp-button');
    
    // --- Initial Setup ---
    loadSound('click', 'click.mp3');
    loadSound('confirm', 'confirm.mp3');

    // --- Event Listeners ---

    // Open invitation from splash screen
    splashScreen.addEventListener('click', () => {
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }
        playSound('click');
        splashScreen.style.display = 'none';
        invitationContainer.classList.remove('hidden');
        backgroundMusic.play().catch(e => console.error("Music autoplay failed:", e));
    });

    // Toggle background music
    musicToggle.addEventListener('click', () => {
        if (backgroundMusic.paused) {
            backgroundMusic.play();
            musicToggle.classList.remove('music-off');
            musicToggle.classList.add('music-on');
        } else {
            backgroundMusic.pause();
            musicToggle.classList.remove('music-on');
            musicToggle.classList.add('music-off');
        }
    });

    // Open map
    mapButton.addEventListener('click', () => {
        playSound('click');
        window.open('https://www.google.com/maps/search/?api=1&query=Estados+Unidos', '_blank');
    });

    // --- Modal Management ---
    const openModal = (modal) => {
        playSound('click');
        modalBackdrop.classList.remove('hidden');
        modal.classList.remove('hidden');
    };

    const closeModal = () => {
        modalBackdrop.classList.add('hidden');
        document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    };

    confirmButton.addEventListener('click', () => openModal(confirmModal));
    declineButton.addEventListener('click', () => openModal(declineModal));
    adminLink.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(adminLoginModal);
    });

    modalBackdrop.addEventListener('click', closeModal);
    document.querySelectorAll('.close-modal').forEach(btn => btn.addEventListener('click', closeModal));

    // --- RSVP Logic ---
    const getFromStorage = (key) => JSON.parse(localStorage.getItem(key)) || [];
    const saveToStorage = (key, data) => localStorage.setItem(key, JSON.stringify(data));

    // Handle presence confirmation
    submitConfirmation.addEventListener('click', () => {
        const name = document.getElementById('guest-name').value.trim();
        const count = document.getElementById('guest-count').value;

        if (!name || !count || count < 1) {
            alert('Por favor, preencha todos os campos corretamente.');
            return;
        }

        const confirmedList = getFromStorage('confirmed');
        confirmedList.push({ name, count: parseInt(count), date: new Date().toISOString() });
        saveToStorage('confirmed', confirmedList);
        
        closeModal();
        playSound('confirm');
        confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
        
        // WhatsApp Confirmation
        const phoneNumber = '5521980084325';
        const whatsappMessage = `Olá! Confirmo presença no aniversário do Henrique para ${name} (${count} pessoa(s)).`;
        window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(whatsappMessage)}`, '_blank');
        
        const message = `Que alegria receber a sua confirmação! 🥰<br><br>
            Estamos muito felizes em saber que você estará conosco nesse dia tão especial.<br>
            Henrique (e todos nós) já estamos cheios de expectativa e carinho, contando os dias para celebrar ao lado de pessoas tão queridas.<br><br>
            Nos encontramos no dia 22 de Fevereiro de 2026 a partir das 19:00.<br><br>
            Sua presença tornará nossa festa ainda mais inesquecível!<br>
            Com muito carinho,<br>
            henrique e família`;
        
        document.getElementById('response-message-text').innerHTML = message;
        openModal(responseMessageModal);
        
        document.getElementById('guest-name').value = '';
        document.getElementById('guest-count').value = '';
    });

    // Handle presence decline
    submitDecline.addEventListener('click', () => {
        const name = document.getElementById('decline-name').value.trim();
        if (!name) {
            alert('Por favor, digite seu nome.');
            return;
        }

        const declinedList = getFromStorage('declined');
        declinedList.push({ name, date: new Date().toISOString() });
        saveToStorage('declined', declinedList);
        
        closeModal();
        
        const phoneNumber = '5521980084325';
        const message = `Olá, aqui é ${name}. Infelizmente não poderei comparecer ao aniversário do Henrique. Agradeço o convite!`;
        window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
        
        document.getElementById('decline-name').value = '';
    });

    // --- Admin Panel Logic ---
    const ADMIN_PASSWORD = '2026';

    adminLoginButton.addEventListener('click', () => {
        const password = document.getElementById('admin-password').value;
        if (password === ADMIN_PASSWORD) {
            closeModal();
            populateAdminPanel();
            openModal(adminPanel);
        } else {
            alert('Senha incorreta!');
        }
        document.getElementById('admin-password').value = '';
    });

    adminCloseButton.addEventListener('click', () => {
        closeModal();
    });

    const populateAdminPanel = () => {
        const confirmedList = getFromStorage('confirmed');
        const declinedList = getFromStorage('declined');
        
        const confirmedListEl = document.getElementById('confirmed-list');
        const declinedListEl = document.getElementById('declined-list');
        
        confirmedListEl.innerHTML = '';
        declinedListEl.innerHTML = '';

        let totalPeople = 0;
        confirmedList.forEach((guest, index) => {
            totalPeople += guest.count;
            const li = document.createElement('li');
            li.innerHTML = `<span>${guest.name} (+${guest.count - 1})</span> <button class="delete-btn" data-type="confirmed" data-index="${index}">✖</button>`;
            confirmedListEl.appendChild(li);
        });

        declinedList.forEach((guest, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${guest.name}</span> <button class="delete-btn" data-type="declined" data-index="${index}">✖</button>`;
            declinedListEl.appendChild(li);
        });
        
        document.getElementById('confirmed-count').textContent = confirmedList.length;
        document.getElementById('total-people-count').textContent = totalPeople;
        document.getElementById('declined-count').textContent = declinedList.length;
        
        addDeleteListeners();
    };
    
    const addDeleteListeners = () => {
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const type = e.target.dataset.type;
                const index = parseInt(e.target.dataset.index);
                
                if(confirm('Tem certeza que deseja excluir este registro?')){
                    let list = getFromStorage(type);
                    list.splice(index, 1);
                    saveToStorage(type, list);
                    populateAdminPanel();
                }
            });
        });
    };

    // Admin Panel Tabs
    document.querySelectorAll('.tab-button').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            button.classList.add('active');
            document.getElementById(button.dataset.tab).classList.add('active');
        });
    });
    
    // Admin Actions
    printListButton.addEventListener('click', () => {
        const confirmed = getFromStorage('confirmed').map(g => `${g.name} (${g.count} pessoa(s))`).join('<br>');
        const declined = getFromStorage('declined').map(g => g.name).join('<br>');
        const totalPeople = getFromStorage('confirmed').reduce((sum, g) => sum + g.count, 0);

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html><head><title>Lista de Convidados</title>
            <style>body{font-family: sans-serif;} h1,h2{color: #0f4c81;}</style>
            </head><body>
            <h1>Lista de Convidados - Aniversário Henrique</h1>
            <h2>Confirmados (${getFromStorage('confirmed').length} convites | ${totalPeople} pessoas)</h2>
            <p>${confirmed || 'Ninguém confirmou ainda.'}</p>
            <hr>
            <h2>Ausentes (${getFromStorage('declined').length})</h2>
            <p>${declined || 'Nenhuma ausência informada.'}</p>
            </body></html>
        `);
        printWindow.document.close();
        printWindow.print();
    });

    exportWhatsappButton.addEventListener('click', () => {
        const confirmed = getFromStorage('confirmed');
        if (confirmed.length === 0) {
            alert('Não há convidados confirmados para exportar.');
            return;
        }
        
        const totalPeople = confirmed.reduce((sum, g) => sum + g.count, 0);
        let message = `*Lista de Presença - Aniversário do Henrique* 🎉\n\n`;
        message += `*CONFIRMADOS (${confirmed.length} convites | ${totalPeople} pessoas):*\n`;
        confirmed.forEach(g => {
            message += `- ${g.name} (${g.count} pessoa(s))\n`;
        });
        
        const hostPhoneNumber = '5521980084325';
        window.open(`https://wa.me/${hostPhoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
    });

});