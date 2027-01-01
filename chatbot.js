/**
 * Joe — AI Portfolio Assistant Frontend
 * Connects to /api/chat (Vercel serverless function -> Groq API).
 * No API keys or secrets are stored in frontend code.
 */
(function () {
    const MAX_HISTORY = 6;
    const MAX_CHARS = 500;
    const WELCOME_TEXT = "Hello, I'm Joe.\nAsk me anything about Abishek, his skills and his projects.";

    const root = document.getElementById('joeRoot');
    const launcher = document.getElementById('joeLauncher');
    const win = document.getElementById('joeWindow');
    const messagesEl = document.getElementById('joeMessages');
    const suggestionsEl = document.getElementById('joeSuggestions');
    const inputEl = document.getElementById('joeInput');
    const sendBtn = document.getElementById('joeSend');
    const clearBtn = document.getElementById('joeClear');
    const closeBtn = document.getElementById('joeClose');

    if (!root || !launcher || !win || !messagesEl || !inputEl || !sendBtn) return;

    let isOpen = false;
    let isSending = false;
    let hasShownWelcome = false;
    let history = [];
    let conversation = 0;      // changes when the chat is cleared

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // links, e-mail addresses, bold and code inside one line
    function formatInline(line) {
        const link = (href, label) => href[0] === '#'
            ? `<a href="${href}" data-joe-section>${label}</a>`
            : `<a href="${href}"${href.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener noreferrer"'}>${label}</a>`;
        return escapeHtml(line)
            // "[#Contact](/#Contact)" and similar spellings of a section link
            .replace(/\]\(\/#/g, '](#')
            .replace(/\[#(Home|About|Skills|Projects|Contact)\](?=\()/g, '[$1 section]')
            // a bare #Contact or [#Contact] becomes a proper link first
            .replace(/(^|[^(\w\/&])\[?#(Home|About|Skills|Projects|Contact)\b\]?(?!\]?\()/g, (m, before, name) => `${before}[${name} section](#${name})`)
            .replace(
                /\[([^\]]+)\]\(((?:https?:\/\/|mailto:|#)[^\s)]+)\)|(https?:\/\/[^\s<)]*[^\s<).,;:!?*])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g,
                (m, label, href, url, mail) => href ? link(href, label) : url ? link(url, url.replace(/^https?:\/\/(www\.)?|\/$/g, '')) : link('mailto:' + mail, mail)
            )
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/`([^`]+)`/g, '$1');
    }

    // paragraphs and lists
    function formatText(text) {
        let html = '', list = '';
        const close = () => { if (list) html += `</${list}>`; list = ''; };
        text.replace(/\r/g, '').split('\n').forEach(raw => {
            const line = raw.trim();
            const item = line.match(/^(?:([-*•])|(\d+)[.)])\s+(.*)$/);
            if (item) {
                const tag = item[1] ? 'ul' : 'ol';
                if (list !== tag) { close(); html += tag === 'ol' ? `<ol start="${item[2]}">` : '<ul>'; list = tag; }
                html += `<li>${formatInline(item[3])}</li>`;
            } else if (line) {
                close();
                html += `<p>${formatInline(line.replace(/^#{1,6}\s+/, ''))}</p>`;
            }
        });
        close();
        return html;
    }

    function scrollToBottom() {
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function appendMessage(role, text, isError = false) {
        const row = document.createElement('div');
        row.className = `joe-msg-row ${role === 'user' ? 'is-user' : 'is-ai'}${isError ? ' is-error' : ''}`;

        const bubble = document.createElement('div');
        bubble.className = 'joe-bubble';
        bubble.innerHTML = formatText(text);
        row.appendChild(bubble);

        messagesEl.appendChild(row);
        // a long answer is read from its beginning
        if (role !== 'user' && row.offsetHeight > messagesEl.clientHeight - 80) messagesEl.scrollTop = row.offsetTop - 70;
        else scrollToBottom();
        return row;
    }

    function showTyping() {
        const row = document.createElement('div');
        row.className = 'joe-msg-row is-ai';
        row.id = 'joeTypingRow';

        const bubble = document.createElement('div');
        bubble.className = 'joe-bubble';
        bubble.innerHTML = '<div class="joe-typing-dots" aria-label="Joe is typing"><span></span><span></span><span></span></div>';

        row.appendChild(bubble);
        messagesEl.appendChild(row);
        scrollToBottom();
    }

    function hideTyping() {
        const typingRow = document.getElementById('joeTypingRow');
        if (typingRow) typingRow.remove();
    }

    function setOpen(nextState) {
        isOpen = nextState;
        root.classList.toggle('is-open', isOpen);
        win.setAttribute('aria-hidden', String(!isOpen));
        launcher.setAttribute('aria-expanded', String(isOpen));

        if (isOpen) {
            if (!hasShownWelcome) {
                appendMessage('assistant', WELCOME_TEXT).classList.add('is-welcome');
                hasShownWelcome = true;
            }
            // on touch screens the keyboard would cover the chat straight away
            if (matchMedia('(hover: hover)').matches) setTimeout(() => inputEl.focus(), 220);
        } else if (win.contains(document.activeElement)) {
            launcher.focus({ preventScroll: true });
        }
    }

    function clearConversation() {
        history = [];
        conversation++;
        isSending = false;
        sendBtn.disabled = false;
        messagesEl.innerHTML = '';
        hasShownWelcome = true;
        appendMessage('assistant', WELCOME_TEXT).classList.add('is-welcome');
        if (suggestionsEl) suggestionsEl.classList.remove('is-hidden');
        if (matchMedia('(hover: hover)').matches) inputEl.focus();
    }

    // POST to our own server, which holds the API key
    async function ask(payload) {
        const post = url => fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(20000)
        });
        const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.port !== '3000';
        let response = await post('/api/chat');
        // VS Code Live Server only serves files: ask dev-server.js instead
        if (local && (response.status === 404 || response.status === 405)) {
            try {
                response = await post('http://localhost:3000/api/chat');
            } catch {
                throw new Error('To chat from Live Server, also run "node dev-server.js" in the project folder.');
            }
        }
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.reply) throw new Error(data.error || 'Sorry, I could not answer that right now. Please try again.');
        return data.reply;
    }

    function showError(message, question) {
        const row = appendMessage('assistant', message, true);
        const again = document.createElement('button');
        again.type = 'button';
        again.className = 'joe-retry';
        again.textContent = 'Try again';
        again.addEventListener('click', () => {
            if (isSending) return;
            row.remove();
            sendQuestion(question, true);
        });
        row.querySelector('.joe-bubble').appendChild(again);
        scrollToBottom();
    }

    async function sendQuestion(rawText, isRetry = false) {
        const question = (rawText || '').trim();
        if (!question || isSending) return;

        if (question.length > MAX_CHARS) {
            appendMessage('assistant', `Please keep your message under ${MAX_CHARS} characters.`, true);
            return;
        }

        isSending = true;
        sendBtn.disabled = true;
        const mine = conversation;
        if (!isRetry) {
            inputEl.value = '';
            if (suggestionsEl) suggestionsEl.classList.add('is-hidden');
            appendMessage('user', question);
        }
        showTyping();

        try {
            const reply = await ask({ question, history: history.slice(-MAX_HISTORY) });
            if (mine !== conversation) return;      // cleared while waiting
            hideTyping();
            appendMessage('assistant', reply);
            history.push({ role: 'user', content: question }, { role: 'assistant', content: reply });
            history = history.slice(-MAX_HISTORY);
        } catch (err) {
            if (mine !== conversation) return;
            hideTyping();
            const message = err.name === 'TimeoutError' ? 'That took too long. Please try again.'
                : err instanceof TypeError ? 'I could not connect. Please check your internet connection and try again.'
                : err.message;
            showError(message, question);
        } finally {
            if (mine === conversation) {
                isSending = false;
                sendBtn.disabled = false;
                if (isOpen && matchMedia('(hover: hover)').matches) inputEl.focus();
            }
        }
    }

    // Fit the space that is really visible: phone keyboards, landscape, short windows
    const view = window.visualViewport;
    function fit() {
        const height = view ? view.height : innerHeight;
        const zoomed = view && view.scale > 1.05;
        const keyboard = view && !zoomed ? Math.max(0, innerHeight - view.height - view.offsetTop) : 0;
        root.style.setProperty('--joe-h', `${zoomed ? innerHeight : height}px`);
        root.style.setProperty('--joe-kb', `${keyboard}px`);
        const wasTight = root.classList.contains('is-tight');
        root.classList.toggle('is-tight', !zoomed && height < 500);
        if (isOpen && !wasTight && root.classList.contains('is-tight')) scrollToBottom();
    }
    fit();
    if (view) { view.addEventListener('resize', fit); view.addEventListener('scroll', fit); }
    window.addEventListener('resize', fit);

    // Event bindings
    launcher.addEventListener('click', () => setOpen(!isOpen));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    // Joe's links to a section of this page: go there, and make room on phones
    messagesEl.addEventListener('click', (e) => {
        const link = e.target.closest('[data-joe-section]');
        if (!link) return;
        const section = document.getElementById(link.getAttribute('href').slice(1));
        if (!section) return;
        e.preventDefault();
        if (innerWidth <= 520 || root.classList.contains('is-tight')) setOpen(false);
        // same trip as the site's own menu
        const menuLink = document.querySelector(`a[href="#${section.id}"]:not([data-joe-section])`);
        menuLink ? menuLink.click() : section.scrollIntoView();
    });
    if (clearBtn) clearBtn.addEventListener('click', clearConversation);

    sendBtn.addEventListener('click', () => sendQuestion(inputEl.value));

    inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendQuestion(inputEl.value);
        }
    });

    if (suggestionsEl) {
        suggestionsEl.addEventListener('click', (e) => {
            const chip = e.target.closest('.joe-chip');
            if (!chip) return;
            const q = chip.getAttribute('data-q') || chip.textContent.trim();
            sendQuestion(q);
        });
    }

    document.addEventListener('keydown', (e) => {
        // a project or skill popup in front handles its own Escape
        if (e.key === 'Escape' && isOpen && !document.body.classList.contains('modal-open')) {
            setOpen(false);
        }
    }, true);
})();
