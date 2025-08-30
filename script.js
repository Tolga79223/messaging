const API_URL = "/.netlify/functions";
const authContainer = document.getElementById("auth");
const appContainer = document.getElementById("app");
const authBtn = document.getElementById("authBtn");
const toggleLink = document.getElementById("toggleLink");
const authTitle = document.getElementById("authTitle");
const toggleText = document.getElementById("toggleText");
const errorMsg = document.getElementById("errorMsg");
const currentUser = document.getElementById("currentUser");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const chatMessages = document.getElementById("chatMessages");

let isLogin = true;
let loggedInUser = null;

// Toggle login/register
toggleLink.addEventListener("click", () => {
    isLogin = !isLogin;
    authTitle.innerText = isLogin ? "Login" : "Register";
    authBtn.innerText = isLogin ? "Login" : "Register";
    toggleText.innerText = isLogin ? "Don’t have an account?" : "Already have an account?";
    toggleLink.innerText = isLogin ? " Register" : " Login";
    errorMsg.innerText = "";
});

// Login/Register
authBtn.addEventListener("click", async() => {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    if (!username || !password) return (errorMsg.innerText = "Fill all fields");

    const res = await fetch(`${API_URL}/${isLogin ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (data.error) return (errorMsg.innerText = data.error);

    loggedInUser = data;
    authContainer.classList.add("hidden");
    appContainer.classList.remove("hidden");
    currentUser.innerText = `${loggedInUser.username} (#${loggedInUser.number_id})`;
});

// Auto-expand textarea
messageInput.addEventListener("input", () => {
    messageInput.style.height = "auto";
    messageInput.style.height = messageInput.scrollHeight + "px";
});

// Send message
sendBtn.addEventListener("click", async() => {
    const message = messageInput.value.trim();
    if (!message) return;
    await fetch(`${API_URL}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender_id: loggedInUser.id, receiver_number: 0, content: message }) // Example: 0 = bot
    });
    addMessage(message, "sent");
    messageInput.value = "";
    messageInput.style.height = "auto";
});

// ENTER = send, SHIFT+ENTER = newline
messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        if (e.shiftKey) return;
        e.preventDefault();
        sendBtn.click();
    }
});

// Message UI
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

function addMessage(message, type) {
    const div = document.createElement("div");
    div.classList.add("message", type);
    div.innerHTML = `<span class="message-text">${message}</span>
                   <div class="message-footer"><span class="timestamp">${getCurrentTime()}</span></div>`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}