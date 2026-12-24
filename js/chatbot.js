(function () {
    'use strict';

    if (window.__PROPERTY_CHATBOT_LOADED__) return;
    window.__PROPERTY_CHATBOT_LOADED__ = true;

    var SHEET_URL = 'https://script.google.com/macros/s/AKfycbzpIVXtAKwrHzQBDH5XopfQowKUjQShHGQA2wGvhVJrlo6GYhT-Q3J8BZVIb5IasbDZ/exec';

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
        avatar.src = 'img/divyapatel.gif';
        avatar.alt = 'Advisor';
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
            avatar.src = 'img/divyapatel.gif';
            avatar.alt = 'Advisor';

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
                setTimeout(function () { toggleChat(false); }, 4000);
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
        params.push('Name=' + encodeURIComponent(state.name));
        params.push('Mobile=' + encodeURIComponent(state.phone));
        params.push('source=' + encodeURIComponent('GK FSignature Clone'));
        params.push('timestamp=' + encodeURIComponent(new Date().toISOString()));
        new Image().src = SHEET_URL + '?' + params.join('&');
    }

    function startChat() {
        if (state.started) return;
        state.started = true;
        bot('Hello! I\'m Divya Patel. How may I assist you today?', 600, function () {
            options([
                'Pricing & Floor Plans',
                'Download Brochure',
                'Get Best Quote',
                'Site Visit',
                'Call Back'
            ], 'block');
        });
    }

    function toggleChat(open) {
        var box = document.getElementById('property-chatbot');
        if (!box) return;
        var shouldOpen = open === undefined ? box.classList.contains('hidden') : open;
        box.classList.toggle('hidden', !shouldOpen);
        if (shouldOpen) startChat();
    }

    function build() {
        if (document.getElementById('property-chatbot')) return;

        var launcher = create('button');
        launcher.id = 'chatbot-launcher';
        launcher.type = 'button';
        launcher.setAttribute('aria-label', 'Open property chatbot');
        launcher.innerHTML = '<span class="launcher-ring"></span><img src="img/divyapatel.gif" alt="Chat">';

        var box = create('section', 'hidden');
        box.id = 'property-chatbot';
        box.setAttribute('aria-live', 'polite');
        box.innerHTML = '' +
            '<div class="chat-header">' +
                '<div class="header-left">' +
                    '<img class="agent-img" src="img/divyapatel.gif" alt="Advisor">' +
                    '<div><div class="bot-name">Divya Patel <span class="online-dot"></span></div><div class="bot-role">Property Advisor</div></div>' +
                '</div>' +
                '<button type="button" class="chat-close" aria-label="Close chat">&times;</button>' +
            '</div>' +
            '<div id="chat-body"></div>' +
            '<div class="chat-input"><input id="chatInput" placeholder="Type here..." autocomplete="off"><button id="sendBtn" type="button">&#10148;</button></div>';

        document.body.appendChild(launcher);
        document.body.appendChild(box);

        var input = document.getElementById('chatInput');
        launcher.addEventListener('click', function () { toggleChat(); });
        box.querySelector('.chat-close').addEventListener('click', function () { toggleChat(false); });
        document.getElementById('sendBtn').addEventListener('click', function () { handle(input.value); });
        input.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') handle(input.value);
        });
    }

    ready(build);
})();
