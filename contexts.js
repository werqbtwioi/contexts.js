// contexts.js - КОНТЕКСТЫ (УПРОЩЕННАЯ РАБОЧАЯ ВЕРСИЯ)
console.log('💬 Загрузка модуля контекстов...');

let currentContext = null;
let contexts = [];
let messages = new Map();

// Загрузить контексты
function loadContexts() {
    const saved = localStorage.getItem('mxm_contexts');
    
    if (saved) {
        try {
            contexts = JSON.parse(saved);
            console.log(`📁 Загружено ${contexts.length} контекстов`);
        } catch (e) {
            console.error('Ошибка загрузки контекстов:', e);
            contexts = createDefaultContexts();
        }
    } else {
        contexts = createDefaultContexts();
    }
    
    saveContexts();
    updateContextList();
}

// Создать дефолтные контексты
function createDefaultContexts() {
    return [
        {
            id: 'general',
            name: 'Основной чат',
            description: 'Общий чат для всех пользователей',
            duration: Infinity,
            createdBy: 'system',
            createdAt: new Date().toISOString(),
            expiresAt: null,
            participants: ['all'],
            unread: 0,
            isPublic: true,
            type: 'general',
            contextID: 'MXM-GENERAL'
        },
        {
            id: 'help',
            name: 'Помощь и поддержка',
            description: 'Задавайте вопросы о работе MXM',
            duration: Infinity,
            createdBy: 'system',
            createdAt: new Date().toISOString(),
            expiresAt: null,
            participants: ['all'],
            unread: 0,
            isPublic: true,
            type: 'help',
            contextID: 'MXM-HELP'
        }
    ];
}

// Сохранить контексты
function saveContexts() {
    try {
        localStorage.setItem('mxm_contexts', JSON.stringify(contexts));
    } catch (e) {
        console.error('Ошибка сохранения контекстов:', e);
    }
}

// Обновить список контекстов
function updateContextList() {
    const container = document.getElementById('chatsList');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (contexts.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: #999;">
                <div style="font-size: 48px; margin-bottom: 10px;">💬</div>
                <h3 style="margin-bottom: 10px; color: #666;">Нет контекстов</h3>
                <p>Создайте свой первый контекст!</p>
            </div>
        `;
        return;
    }
    
    contexts.forEach(context => {
        const lastMessage = getLastMessage(context.id);
        const isActive = currentContext?.id === context.id;
        
        const chatDiv = document.createElement('div');
        chatDiv.className = `chat-card ${isActive ? 'active' : ''}`;
        chatDiv.onclick = () => selectContext(context);
        
        const avatarColor = context.type === 'private' ? '#4ade80' : '#667eea';
        
        chatDiv.innerHTML = `
            <div class="chat-avatar" style="background: ${avatarColor}; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px;">
                ${context.type === 'private' ? '👤' : '💬'}
            </div>
            <div class="chat-info">
                <div class="chat-name">${context.name}</div>
                <div class="chat-preview">${lastMessage?.text?.substring(0, 40) || context.description || 'Нет сообщений'}</div>
            </div>
            ${context.unread > 0 ? `<div class="unread-badge">${context.unread}</div>` : ''}
        `;
        
        container.appendChild(chatDiv);
    });
}

// Получить последнее сообщение
function getLastMessage(contextId) {
    const contextMessages = messages.get(contextId) || [];
    return contextMessages[contextMessages.length - 1];
}

// Загрузить сообщения
function loadMessages() {
    contexts.forEach(context => {
        const saved = localStorage.getItem(`mxm_messages_${context.id}`);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                messages.set(context.id, parsed);
            } catch (e) {
                console.log('Ошибка загрузки сообщений:', e);
                messages.set(context.id, []);
            }
        } else {
            messages.set(context.id, []);
        }
    });
}

// Выбрать контекст
function selectContext(context) {
    currentContext = context;
    
    console.log(`💬 Выбран контекст: ${context.name}`);
    
    // На мобильных устройствах показываем окно чата
    if (window.innerWidth <= 768) {
        const chatWindow = document.getElementById('chatWindow');
        if (chatWindow) {
            chatWindow.classList.add('active');
        }
    }
    
    // Обновляем заголовок чата
    document.getElementById('chatTitle').textContent = context.name;
    document.getElementById('chatStatus').textContent = context.description || 'Начните общение';
    
    // Обновляем список контекстов
    updateContextList();
    
    // Загружаем сообщения для этого контекста
    loadContextMessages(context.id);
    
    // Сбрасываем счетчик непрочитанных
    if (context.unread > 0) {
        context.unread = 0;
        saveContexts();
        updateContextList();
    }
}

// Загрузить сообщения контекста
function loadContextMessages(contextId) {
    const container = document.getElementById('messagesContainer');
    const contextMessages = messages.get(contextId) || [];
    
    container.innerHTML = '';
    
    if (contextMessages.length === 0) {
        const context = contexts.find(c => c.id === contextId);
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: #999;">
                <div style="font-size: 48px; margin-bottom: 10px;">💬</div>
                <h3 style="margin-bottom: 10px; color: #666;">${context?.name || 'Чат'}</h3>
                <p>Это начало контекста "${context?.name || 'чата'}"</p>
            </div>
        `;
        return;
    }
    
    contextMessages.forEach(msg => {
        if (typeof displayMessage === 'function') {
            displayMessage(msg, msg.sender === currentUser?.id);
        }
    });
    
    if (typeof scrollToBottom === 'function') {
        scrollToBottom();
    }
}

// Показать модалку нового контекста
function showNewContextModal() {
    if (!currentUser) {
        showNotification('Сначала авторизуйтесь', 'warning');
        return;
    }
    
    document.getElementById('contextName').value = '';
    document.getElementById('contextDescription').value = '';
    document.getElementById('contextDuration').value = '24';
    document.getElementById('contextID').value = 'MXM-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    
    showModal('contextModal');
}

// Создать контекст
function createContext() {
    const name = document.getElementById('contextName').value.trim();
    const description = document.getElementById('contextDescription').value.trim();
    const duration = parseInt(document.getElementById('contextDuration').value);
    
    if (!name) {
        showNotification('Введите название контекста', 'warning');
        return;
    }
    
    const context = {
        id: 'ctx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        name: name,
        description: description,
        duration: duration,
        createdBy: currentUser.id,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + duration * 60 * 60 * 1000).toISOString(),
        participants: [currentUser.id],
        unread: 0,
        isPublic: false,
        type: 'group'
    };
    
    // Добавляем локально
    contexts.push(context);
    saveContexts();
    updateContextList();
    closeModal('contextModal');
    
    // Выбираем созданный контекст
    selectContext(context);
    
    showNotification(`Контекст "${name}" создан!`, 'success');
}

// Инициализация чата
function initializeChat() {
    loadContexts();
    loadMessages();
    
    // Показать основной чат по умолчанию
    const generalContext = contexts.find(ctx => ctx.id === 'general');
    if (generalContext) {
        selectContext(generalContext);
    }
}

// Экспортируем функции
window.loadContexts = loadContexts;
window.selectContext = selectContext;
window.showNewContextModal = showNewContextModal;
window.createContext = createContext;
window.initializeChat = initializeChat;

console.log('✅ Модуль контекстов загружен');