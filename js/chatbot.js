(function () {
    'use strict';

    if (window.__PROPERTY_CHATBOT_LOADED__) return;
    window.__PROPERTY_CHATBOT_LOADED__ = true;

    var SHEET_URL = 'https://script.google.com/macros/s/AKfycbzpIVXtAKwrHzQBDH5XopfQowKUjQShHGQA2wGvhVJrlo6GYhT-Q3J8BZVIb5IasbDZ/exec';
    var AVATAR = 'img/priya.webp';

    var state = {
        step: 'menu',
        service: '',
        config: '',
        name: '',
        phone: '',
        sent: false,
        started: false
    };

    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    function time() {
        return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function text(value) {
        return String(value == null ? '' : value);
    }

    function create(tag, className, content) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (content !== undefined) node.textContent = content;
        return node;
    }

    function chatBody() {
        return document.getElementById('chat-body');
    }

    function scrollBottom() {
        var body = chatBody();
        if (body) body.scrollTop = body.scrollHeight;
    }

    function removeOptions() {
        var old = document.getElementById('chat-options');
        if (old) old.remove();
    }

    function addTyping() {
        var body = chatBody();
        if (!body) return null;
        var row = create('div', 'bot-msg bubble typing-row');
        var avatar = create('img');
        avatar.src = AVATAR;
        avatar.alt = 'Priya';
        var bubble = create('div', 'typing-bubble');
        bubble.innerHTML = '<span></span><span></span><span></span>';
        row.appendChild(avatar);
        row.appendChild(bubble);
        body.appendChild(row);
        scrollBottom();
        return row;
    }

    function bot(message, delay, callback) {
        if (typeof delay === 'function') {
            callback = delay;
            delay = 600;
        }
        delay = delay == null ? 600 : delay;
        var typing = addTyping();
        setTimeout(function () {
            if (typing) typing.remove();
            var body = chatBody();
            if (!body) return;

            var row = create('div', 'bot-msg bubble');
            var avatar = create('img');
            avatar.src = AVATAR;
            avatar.alt = 'Priya';

            var content = create('div');
            var bubble = create('div', 'bot-text', message);
            var stamp = create('div', 'time', time());

            content.appendChild(bubble);
            content.appendChild(stamp);
            row.appendChild(avatar);
            row.appendChild(content);
            body.appendChild(row);
            scrollBottom();
            if (callback) callback();
        }, delay);
    }

    function user(message) {
        var body = chatBody();
        if (!body) return;
        var row = create('div', 'user-msg bubble');
        var content = create('div');
        var bubble = create('div', 'user-text', message);
        var stamp = create('div', 'time right', time());
        content.appendChild(bubble);
        content.appendChild(stamp);
        row.appendChild(content);
        body.appendChild(row);
        scrollBottom();
    }

    function options(list, mode) {
        removeOptions();
        var body = chatBody();
        if (!body) return;
        var wrap = create('div', mode === 'block' ? 'options-block' : 'options-inline');
        wrap.id = 'chat-options';

        list.forEach(function (label) {
            var button = create('button', '', label);
            button.type = 'button';
            button.addEventListener('click', function () { handle(label); });
            wrap.appendChild(button);
        });

        body.appendChild(wrap);
        scrollBottom();
    }

    function isProperName(value) {
        var name = text(value).trim().replace(/\s+/g, ' ');
        if (name.length < 2) return false;
        if (/@/.test(name)) return false;
        return /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(name);
    }

    function isValidPhone(value) {
        return /^[6-9][0-9]{9}$/.test(text(value).trim());
    }

    function handle(value) {
        value = text(value).trim();
        if (!value) return;

        var input = document.getElementById('chatInput');

        if (state.step === 'name' && !isProperName(value)) {
            alert('Please write proper name.');
            if (input) input.value = '';
            return;
        }

        if (state.step === 'phone' && !isValidPhone(value)) {
            alert('Please enter a valid 10 digit mobile number.');
            if (input) input.value = '';
            return;
        }

        user(value);
        removeOptions();
        if (input) input.value = '';

        switch (state.step) {
            case 'menu':
                state.service = value;
                bot('Which configuration are you looking for?', 500, function () {
                    options(['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Other'], 'inline');
                    state.step = 'config';
                });
                break;

            case 'config':
                state.config = value;
                bot('May I know your name?');
                state.step = 'name';
                break;

            case 'name':
                state.name = value;
                bot('Please enter your mobile number');
                state.step = 'phone';
                break;

            case 'phone':
                value = value.replace(/\D/g, '');
                if (!/^[6-9][0-9]{9}$/.test(value)) {
                    bot('Please enter a valid 10-digit mobile number');
                    return;
                }

                state.phone = value;
                if (!state.sent) sendLead();
                bot('Thank you! Our team will contact you shortly.');
                setTimeout(function () { window.location.href = '/thank-you'; }, 2000);
                state.step = 'done';
                break;

            default:
                bot('Thank you! Our team will contact you shortly.');
                break;
        }
    }

    function sendLead() {
        state.sent = true;
        var params = [];
        params.push('timestamp=' + encodeURIComponent(new Date().toISOString()));
        params.push('source=' + encodeURIComponent('GK FSignature - Chatbot'));
        params.push('Name=' + encodeURIComponent(state.name));
        params.push('Mobile=' + encodeURIComponent(state.phone));
        params.push('CTA=Chatbot');
        var choice = (state.service || '') + (state.config ? ' - ' + state.config : '');
        if (choice) params.push('ChatbotChoice=' + encodeURIComponent(choice));
        new Image().src = SHEET_URL + '?' + params.join('&');
    }

    function startChat() {
        if (state.started) return;
        state.started = true;
        bot('Hi, I\u2019m Priya from Homesfy \ud83d\udc4b', 400, function () {
            bot('How can I help you today?', 400, function () {
                options([
                    'Pricing & Floor Plans \ud83d\udcb8\ud83d\udcb8',
                    'Download Brochure \u2b07\ufe0f',
                    'Get The Best Quote \ud83d\udc46',
                    'Site Visit Or Virtual Tour \ud83d\udc8c',
                    'Pricing on Whatsapp \u2705',
                    'Get A Call Back \ud83d\udcde'
                ], 'block');
            });
        });
    }

    function toggleChat(open) {
        var box = document.getElementById('property-chatbot');
        var modal = document.getElementById('chatbot-modal');
        if (!box) return;
        var shouldOpen = open === undefined ? box.classList.contains('hidden') : open;
        box.classList.toggle('hidden', !shouldOpen);
        if (modal) modal.classList.add('hidden');
        if (shouldOpen) startChat();
    }

    function build() {
        if (document.getElementById('property-chatbot')) return;

        var launcher = create('button');
        launcher.id = 'chatbot-launcher';
        launcher.type = 'button';
        launcher.setAttribute('aria-label', 'Chat with us');
        launcher.innerHTML =
            '<img src="' + AVATAR + '" alt="Priya">' +
            '<div class="launcher-text">' +
                '<span class="launcher-title">Chat with us</span>' +
                '<span class="launcher-subtitle">Expert help in minutes</span>' +
            '</div>';

        var modal = create('div');
        modal.id = 'chatbot-modal';
        modal.innerHTML =
            '<button type="button" class="modal-close" aria-label="Close">&times;</button>' +
            '<h3 class="modal-title">Hey, I\u2019m Priya !</h3>' +
            '<p class="modal-message">How can I help you?</p>' +
            '<button type="button" class="modal-button">Let\u2019s Chat</button>';

        var box = create('section', 'hidden');
        box.id = 'property-chatbot';
        box.setAttribute('aria-live', 'polite');
        box.innerHTML =
            '<div class="chat-header">' +
                '<div class="header-left">' +
                    '<img class="agent-img" src="' + AVATAR + '" alt="Priya">' +
                    '<div><div class="bot-name">Priya </div><div class="bot-role"><span class="online-dot"></span> Live property expert \u2022</div></div>' +
                '</div>' +
                '<button type="button" class="chat-close" aria-label="Close chat">&times;</button>' +
            '</div>' +
            '<div id="chat-body"></div>' +
            '<div class="chat-input"><input id="chatInput" placeholder="Write a reply.." autocomplete="off"><button id="sendBtn" type="button">&#10148;</button></div>';

        document.body.appendChild(launcher);
        document.body.appendChild(modal);
        document.body.appendChild(box);

        var input = document.getElementById('chatInput');
        launcher.addEventListener('click', function () {
            var m = document.getElementById('chatbot-modal');
            if (m && !m.classList.contains('hidden')) {
                toggleChat(true);
            } else {
                var chatBox = document.getElementById('property-chatbot');
                if (chatBox && !chatBox.classList.contains('hidden')) {
                    toggleChat(false);
                } else {
                    if (m) m.classList.toggle('hidden');
                }
            }
        });
        modal.querySelector('.modal-button').addEventListener('click', function () { toggleChat(true); });
        modal.querySelector('.modal-close').addEventListener('click', function () { modal.classList.add('hidden'); });
        box.querySelector('.chat-close').addEventListener('click', function () { toggleChat(false); });
        document.getElementById('sendBtn').addEventListener('click', function () { handle(input.value); });
        input.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') handle(input.value);
        });

        setTimeout(function () {
            var m = document.getElementById('chatbot-modal');
            if (m) m.classList.remove('hidden');
        }, 2000);
    }

    ready(build);
})();
