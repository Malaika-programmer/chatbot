const promt = document.querySelector("#promt");
const btn = document.querySelector("#btn");
const chatContainer = document.querySelector("#chat-container");
const welcome = document.querySelector("#welcome");
const chatHistory = document.querySelector("#chat-history");

// On Netlify: API key stays secret in the serverless function.
// Locally: calls OpenRouter directly (key only visible on your own machine).
const IS_LOCAL = location.hostname === "localhost" || location.hostname === "127.0.0.1" || location.protocol === "file:";
const API_URL = IS_LOCAL
    ? "https://openrouter.ai/api/v1/chat/completions"
    : "/.netlify/functions/chat";
const LOCAL_API_KEY = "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";

const conversationHistory = [];

// Auto-resize textarea
promt.addEventListener("input", () => {
    promt.style.height = "auto";
    promt.style.height = promt.scrollHeight + "px";
});

function appendMessage(text, type) {
    welcome.classList.add("hidden");

    const row = document.createElement("div");
    row.classList.add(type === "user" ? "user-chatbox" : "ai-chatbox");

    const avatar = document.createElement("img");
    avatar.classList.add("avatar");
    avatar.src = type === "user" ? "/user.png" : "/ai.png";
    avatar.alt = type === "user" ? "User" : "Nova AI";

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
    welcome.classList.add("hidden");

    const row = document.createElement("div");
    row.classList.add("ai-chatbox");

    const avatar = document.createElement("img");
    avatar.classList.add("avatar");
    avatar.src = "/ai.png";
    avatar.alt = "Nova AI";

    const bubble = document.createElement("div");
    bubble.classList.add("bubble");
    bubble.innerHTML = `<div class="typing-indicator"><span></span><span></span><span></span></div>`;

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatContainer.appendChild(row);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return row;
}

function addToHistory(text) {
    const item = document.createElement("div");
    item.classList.add("history-item");
    item.textContent = text.length > 30 ? text.slice(0, 30) + "…" : text;
    chatHistory.prepend(item);
}

async function getApiResponse(userMessage, isRetry = false) {
    if (!isRetry) {
        conversationHistory.push({ role: "user", content: userMessage });
    }

    btn.disabled = true;
    const typingBox = showTypingIndicator();

    try {
        const headers = { "Content-Type": "application/json" };
        if (IS_LOCAL) {
            headers["Authorization"] = `Bearer ${LOCAL_API_KEY}`;
            headers["HTTP-Referer"] = window.location.href;
        }

        const body = IS_LOCAL
            ? JSON.stringify({ model: "openrouter/free", messages: conversationHistory })
            : JSON.stringify({ messages: conversationHistory });

        const response = await fetch(API_URL, {
            method: "POST",
            headers,
            body
        });

        const data = await response.json();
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
            appendMessage(`Error: ${data.error.message}`, "ai");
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
        appendMessage("Sorry, something went wrong. Please try again.", "ai");
    }
}

function handleSend() {
    const userMessage = promt.value.trim();
    if (!userMessage || btn.disabled) return;

    appendMessage(userMessage, "user");
    addToHistory(userMessage);
    promt.value = "";
    promt.style.height = "auto";
    getApiResponse(userMessage);
}

function newChat() {
    conversationHistory.length = 0;
    chatContainer.innerHTML = "";
    welcome.classList.remove("hidden");
    closeSidebar();
    promt.focus();
}

function openSidebar() {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebar-overlay").classList.add("open");
}

function closeSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-overlay").classList.remove("open");
}

function useSuggestion(el) {
    promt.value = el.textContent.replace(/^[\p{Emoji}\s]+/u, "").trim();
    promt.focus();
}

btn.addEventListener("click", handleSend);

promt.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
});
