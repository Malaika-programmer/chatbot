const promt = document.querySelector("#promt");
const btn = document.querySelector("#btn");
const chatContainer = document.querySelector("#chat-container");
const welcome = document.querySelector("#welcome");
const chatHistory = document.querySelector("#chat-history");
const authModal = document.querySelector("#auth-modal");
const authTitle = document.querySelector("#auth-title");
const authModeLabel = document.querySelector("#auth-mode-label");
const authSubmit = document.querySelector("#auth-submit");
const authSwitch = document.querySelector("#auth-switch");
const nameField = document.querySelector("#name-field");
const authName = document.querySelector("#auth-name");
const authEmail = document.querySelector("#auth-email");
const authPassword = document.querySelector("#auth-password");
const authNote = document.querySelector("#auth-note");
const authStatus = document.querySelector("#auth-status");

const IS_FILE_PREVIEW = location.protocol === "file:";
const API_URL = "/.netlify/functions/chat";

const conversationHistory = [];
let authMode = "login";

function toggleMenu() {
    document.querySelector("#navbar")?.classList.toggle("open");
}

if (promt) {
    promt.addEventListener("input", () => {
        promt.style.height = "auto";
        promt.style.height = promt.scrollHeight + "px";
    });
}

function appendMessage(text, type) {
    welcome?.classList.add("hidden");

    const row = document.createElement("div");
    row.classList.add(type === "user" ? "user-chatbox" : "ai-chatbox");

    const avatar = document.createElement("img");
    avatar.classList.add("avatar");
    avatar.src = type === "user" ? "user.png" : "ai.png";
    avatar.alt = type === "user" ? "User" : "MalaikaChatbot";

    const bubble = document.createElement("div");
    bubble.classList.add("bubble");
    bubble.textContent = text;

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatContainer.appendChild(row);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return bubble;
}

function showTypingIndicator() {
    welcome?.classList.add("hidden");

    const row = document.createElement("div");
    row.classList.add("ai-chatbox");

    const avatar = document.createElement("img");
    avatar.classList.add("avatar");
    avatar.src = "ai.png";
    avatar.alt = "MalaikaChatbot";

    const bubble = document.createElement("div");
    bubble.classList.add("bubble");
    bubble.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatContainer.appendChild(row);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return row;
}

function addToHistory(text) {
    if (!chatHistory) return;
    const item = document.createElement("div");
    item.classList.add("history-item");
    item.textContent = text.length > 32 ? text.slice(0, 32) + "..." : text;
    chatHistory.prepend(item);
}

function getErrorMessage(data, status) {
    const message = data?.error?.message || "No response received. Please try again.";
    const lowerMessage = message.toLowerCase();

    if (IS_FILE_PREVIEW) {
        return "Chat API cannot run from a direct file preview. Run the site with Netlify Dev or deploy it to Netlify.";
    }

    if (lowerMessage.includes("user not found")) {
        return "OpenRouter API key is invalid or disconnected. Create a new OpenRouter API key and set it as OPENROUTER_API_KEY in Netlify.";
    }

    if (status === 401 || status === 403) {
        return "OpenRouter rejected the API key. Please check OPENROUTER_API_KEY in Netlify environment variables.";
    }

    return message;
}

async function getApiResponse(userMessage, isRetry = false) {
    if (!isRetry) {
        conversationHistory.push({ role: "user", content: userMessage });
    }

    btn.disabled = true;
    const typingBox = showTypingIndicator();

    try {
        if (IS_FILE_PREVIEW) {
            throw new Error("FILE_PREVIEW");
        }

        const headers = { "Content-Type": "application/json" };
        const body = JSON.stringify({ messages: conversationHistory });

        const response = await fetch(API_URL, {
            method: "POST",
            headers,
            body
        });

        const responseText = await response.text();
        let data;
        try {
            data = JSON.parse(responseText);
        } catch {
            data = {
                error: {
                    message: response.status === 404
                        ? "Chat function is not running. Start this project with `node local-server.js` or Netlify Dev instead of VS Code Live Preview."
                        : "Chat server returned an invalid response."
                }
            };
        }
        typingBox.remove();

        if (response.status === 429) {
            const retryMatch = data?.error?.message?.match(/retry in ([\d.]+)s/i);
            const waitSec = retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : 60;
            const retryBubble = appendMessage(`Rate limited. Auto-retrying in ${waitSec}s...`, "ai");
            let remaining = waitSec;
            const interval = setInterval(() => {
                remaining--;
                retryBubble.textContent = `Rate limited. Auto-retrying in ${remaining}s...`;
                if (remaining <= 0) clearInterval(interval);
            }, 1000);
            setTimeout(() => {
                retryBubble.closest(".ai-chatbox").remove();
                getApiResponse(userMessage, true);
            }, waitSec * 1000);
            return;
        }

        btn.disabled = false;

        if (data.error) {
            appendMessage(`Error: ${getErrorMessage(data, response.status)}`, "ai");
            return;
        }

        const aiText = data?.choices?.[0]?.message?.content;
        if (aiText) {
            conversationHistory.push({ role: "assistant", content: aiText });
            appendMessage(aiText, "ai");
        } else {
            appendMessage("No response received. Please try again.", "ai");
        }
    } catch (error) {
        typingBox.remove();
        btn.disabled = false;
        console.error("API Error:", error);
        if (error.message === "FILE_PREVIEW") {
            appendMessage(`Error: ${getErrorMessage(null, 0)}`, "ai");
            return;
        }
        appendMessage("Sorry, something went wrong. Please make sure the Netlify chat function is running.", "ai");
    }
}

function handleSend() {
    if (!promt || !btn) return;
    const userMessage = promt.value.trim();
    if (!userMessage || btn.disabled) return;

    appendMessage(userMessage, "user");
    addToHistory(userMessage);
    promt.value = "";
    promt.style.height = "auto";
    getApiResponse(userMessage);
}

function newChat() {
    if (!chatContainer || !welcome || !promt) {
        window.location.href = "chatbot.html";
        return;
    }

    conversationHistory.length = 0;
    chatContainer.innerHTML = "";
    welcome.classList.remove("hidden");
    promt.focus();
}

function useSuggestion(el) {
    if (!promt) {
        window.location.href = "chatbot.html";
        return;
    }

    promt.value = el.textContent.trim();
    promt.focus();
}

function openAuth(mode) {
    if (!authModal) return;
    authMode = mode;
    const isRegister = mode === "register";

    authTitle.textContent = isRegister ? "Create your MalaikaChatbot account" : "Login to MalaikaChatbot";
    authModeLabel.textContent = isRegister ? "Get started" : "Welcome back";
    authSubmit.textContent = isRegister ? "Create Account" : "Login";
    nameField.classList.toggle("hidden", !isRegister);
    authName.required = isRegister;
    authSwitch.innerHTML = isRegister
        ? 'Already have an account? <button type="button" onclick="openAuth(\'login\')">Login</button>'
        : 'New here? <button type="button" onclick="openAuth(\'register\')">Create an account</button>';
    authNote.textContent = "";
    authModal.classList.remove("hidden");
    setTimeout(() => (isRegister ? authName : authEmail).focus(), 50);
}

function closeAuth() {
    authModal?.classList.add("hidden");
}

function getUsers() {
    return JSON.parse(localStorage.getItem("malaikaUsers") || "[]");
}

function saveUsers(users) {
    localStorage.setItem("malaikaUsers", JSON.stringify(users));
}

function setSession(user) {
    localStorage.setItem("malaikaSession", JSON.stringify({ name: user.name, email: user.email }));
    updateAuthUI();
}

function getSession() {
    return JSON.parse(localStorage.getItem("malaikaSession") || "null");
}

function handleAuthSubmit(event) {
    event.preventDefault();
    const email = authEmail.value.trim().toLowerCase();
    const password = authPassword.value;
    const users = getUsers();

    if (authMode === "register") {
        const name = authName.value.trim();
        if (users.some((user) => user.email === email)) {
            authNote.textContent = "This email is already registered.";
            return;
        }

        const newUser = { name, email, password };
        users.push(newUser);
        saveUsers(users);
        setSession(newUser);
        authNote.textContent = "Account created successfully.";
        setTimeout(closeAuth, 600);
        event.target.reset();
        return;
    }

    const foundUser = users.find((user) => user.email === email && user.password === password);
    if (!foundUser) {
        authNote.textContent = "Invalid email or password.";
        return;
    }

    setSession(foundUser);
    authNote.textContent = "Login successful.";
    setTimeout(closeAuth, 600);
    event.target.reset();
}

function updateAuthUI() {
    const session = getSession();
    const loginButtons = document.querySelectorAll(".text-btn");
    const registerButtons = document.querySelectorAll(".header-actions .btn");

    loginButtons.forEach((button) => {
        button.textContent = session ? "Account" : "Login";
    });

    registerButtons.forEach((button) => {
        button.textContent = session ? "Logout" : "Register";
        button.onclick = session ? logoutUser : () => openAuth("register");
    });

    if (authStatus) {
        authStatus.textContent = session ? `Logged in as ${session.name || session.email}` : "Guest user";
    }
}

function logoutUser() {
    localStorage.removeItem("malaikaSession");
    updateAuthUI();
}

function handleContact(event) {
    event.preventDefault();
    const entry = {
        name: document.querySelector("#contact-name").value.trim(),
        email: document.querySelector("#contact-email").value.trim(),
        message: document.querySelector("#contact-message").value.trim(),
        createdAt: new Date().toISOString()
    };
    const messages = JSON.parse(localStorage.getItem("malaikaContactMessages") || "[]");
    messages.push(entry);
    localStorage.setItem("malaikaContactMessages", JSON.stringify(messages));
    document.querySelector("#contact-note").textContent = "Message saved. Thank you for contacting us.";
    event.target.reset();
}

function handleFeedback(event) {
    event.preventDefault();
    const entry = {
        rating: document.querySelector("#feedback-rating").value,
        message: document.querySelector("#feedback-message").value.trim(),
        createdAt: new Date().toISOString()
    };
    const feedback = JSON.parse(localStorage.getItem("malaikaFeedback") || "[]");
    feedback.push(entry);
    localStorage.setItem("malaikaFeedback", JSON.stringify(feedback));
    document.querySelector("#feedback-note").textContent = "Feedback submitted. Thanks for helping improve MalaikaChatbot.";
    event.target.reset();
}

btn?.addEventListener("click", handleSend);

promt?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        handleSend();
    }
});

authModal?.addEventListener("click", (event) => {
    if (event.target === authModal) closeAuth();
});

updateAuthUI();
