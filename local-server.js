const http = require("http");
const fs = require("fs");
const path = require("path");
const { handler: chatHandler } = require("./netlify/functions/chat");

const root = __dirname;
const port = Number(process.env.PORT || 8888);

loadEnvFile();

const mimeTypes = {
    ".css": "text/css",
    ".html": "text/html",
    ".js": "application/javascript",
    ".json": "application/json",
    ".png": "image/png",
    ".svg": "image/svg+xml"
};

const server = http.createServer(async (request, response) => {
    if (request.url.split("?")[0] === "/.netlify/functions/chat") {
        await handleFunction(request, response);
        return;
    }

    serveStaticFile(request, response);
});

server.listen(port, () => {
    console.log(`MalaikaChatbot local server: http://127.0.0.1:${port}`);
});

function loadEnvFile() {
    const envPath = path.join(root, ".env");
    if (!fs.existsSync(envPath)) return;

    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;

        const equalsIndex = trimmed.indexOf("=");
        if (equalsIndex === -1) continue;

        const key = trimmed.slice(0, equalsIndex).trim();
        const value = trimmed.slice(equalsIndex + 1).trim().replace(/^["']|["']$/g, "");
        if (key && process.env[key] === undefined) {
            process.env[key] = value;
        }
    }
}

function readRequestBody(request) {
    return new Promise((resolve, reject) => {
        let body = "";
        request.on("data", (chunk) => {
            body += chunk;
        });
        request.on("end", () => resolve(body));
        request.on("error", reject);
    });
}

async function handleFunction(request, response) {
    const body = await readRequestBody(request);
    const result = await chatHandler({
        httpMethod: request.method,
        headers: request.headers,
        body
    });

    response.writeHead(result.statusCode || 200, result.headers || { "Content-Type": "application/json" });
    response.end(result.body || "");
}

function serveStaticFile(request, response) {
    const requestPath = decodeURIComponent(request.url.split("?")[0]);
    const filePath = path.normalize(path.join(root, requestPath === "/" ? "index.html" : requestPath));

    if (!filePath.startsWith(root)) {
        response.writeHead(403, { "Content-Type": "text/plain" });
        response.end("Forbidden");
        return;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            response.writeHead(404, { "Content-Type": "text/plain" });
            response.end("File not found");
            return;
        }

        response.writeHead(200, { "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream" });
        response.end(content);
    });
}
