<<<<<<< HEAD
exports.handler = async (event) => {
    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" };
    }

    const API_KEY = process.env.OPENROUTER_API_KEY;
    const MODEL = process.env.OPENROUTER_MODEL || "openrouter/free";
    if (!API_KEY) {
        return {
            statusCode: 500,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ error: { message: "API key not configured. Set OPENROUTER_API_KEY in Netlify environment variables." } })
        };
    }

    let messages;
    try {
        ({ messages } = JSON.parse(event.body));
    } catch {
        return { statusCode: 400, body: JSON.stringify({ error: { message: "Invalid request body." } }) };
    }

    try {
        const nodeFetch = globalThis.fetch ?? require("node-fetch");

        const response = await nodeFetch("", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${API_KEY}`,
                "HTTP-Referer": event.headers["referer"] || event.headers["origin"] || "https://netlify.app"
            },
            body: JSON.stringify({ model: MODEL, messages })
        });

        const data = await response.json();
        if (data?.error?.message?.toLowerCase().includes("user not found")) {
            data.error.message = "OpenRouter API key is invalid or disconnected. Create a new key and set OPENROUTER_API_KEY in Netlify environment variables.";
        }

        return {
            statusCode: response.status,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        };
    } catch (error) {
        return {
            statusCode: 500,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ error: { message: "Internal server error: " + error.message } })
        };
    }
};
=======
exports.handler = async (event) => {
    if (event.httpMethod !== "POST") {
        return { statusCode: 405, body: "Method Not Allowed" };
    }

    const API_KEY = process.env.OPENROUTER_API_KEY;
    if (!API_KEY) {
        return {
            statusCode: 500,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ error: { message: "API key not configured. Set OPENROUTER_API_KEY in Netlify environment variables." } })
        };
    }

    let messages;
    try {
        ({ messages } = JSON.parse(event.body));
    } catch {
        return { statusCode: 400, body: JSON.stringify({ error: { message: "Invalid request body." } }) };
    }

    try {
        const nodeFetch = globalThis.fetch ?? require("node-fetch");

        const response = await nodeFetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${API_KEY}`,
                "HTTP-Referer": event.headers["referer"] || event.headers["origin"] || "https://netlify.app"
            },
            body: JSON.stringify({ model: "openrouter/free", messages })
        });

        const data = await response.json();

        return {
            statusCode: response.status,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        };
    } catch (error) {
        return {
            statusCode: 500,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ error: { message: "Internal server error: " + error.message } })
        };
    }
};
>>>>>>> 7b7beb28e2ba8400b211e5a89fa33084d298500f
