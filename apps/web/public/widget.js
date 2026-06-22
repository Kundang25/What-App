(function () {
  var config = window.AIStaff || {};
  var businessId = config.businessId;
  var apiUrl = config.apiUrl || "http://localhost:4000";
  if (!businessId) {
    console.warn("AIStaff: businessId required");
    return;
  }

  var sessionId = localStorage.getItem("aistaff_session_" + businessId);
  var open = false;

  var btn = document.createElement("button");
  btn.innerHTML = "💬";
  btn.setAttribute("aria-label", "Open chat");
  btn.style.cssText =
    "position:fixed;bottom:20px;right:20px;width:56px;height:56px;border-radius:50%;background:#4f46e5;color:#fff;border:none;font-size:24px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.2);z-index:99999";

  var panel = document.createElement("div");
  panel.style.cssText =
    "display:none;position:fixed;bottom:88px;right:20px;width:340px;height:400px;background:#fff;border-radius:16px;box-shadow:0 8px 32px rgba(0,0,0,.15);z-index:99999;flex-direction:column;font-family:system-ui,sans-serif";
  panel.innerHTML =
    '<div style="background:#4f46e5;color:#fff;padding:12px 16px;border-radius:16px 16px 0 0;font-weight:600">Chat with us</div>' +
    '<div id="aistaff-messages" style="flex:1;overflow-y:auto;padding:12px;font-size:14px"></div>' +
    '<div style="display:flex;gap:8px;padding:12px;border-top:1px solid #e2e8f0">' +
    '<input id="aistaff-input" placeholder="Type a message..." style="flex:1;border:1px solid #cbd5e1;border-radius:8px;padding:8px 12px;font-size:14px" />' +
    '<button id="aistaff-send" style="background:#4f46e5;color:#fff;border:none;border-radius:8px;padding:8px 16px;cursor:pointer">Send</button></div>';
  panel.style.display = "none";
  panel.style.flexDirection = "column";

  document.body.appendChild(panel);
  document.body.appendChild(btn);

  var messagesEl = panel.querySelector("#aistaff-messages");
  var inputEl = panel.querySelector("#aistaff-input");
  var sendBtn = panel.querySelector("#aistaff-send");

  function addMsg(role, text) {
    var div = document.createElement("div");
    div.style.cssText =
      "margin-bottom:8px;padding:8px 12px;border-radius:12px;max-width:85%;font-size:14px;" +
      (role === "user"
        ? "margin-left:auto;background:#4f46e5;color:#fff"
        : "background:#f1f5f9");
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  addMsg("assistant", "Hi! How can I help you today?");

  btn.onclick = function () {
    open = !open;
    panel.style.display = open ? "flex" : "none";
    btn.innerHTML = open ? "✕" : "💬";
  };

  function send() {
    var text = inputEl.value.trim();
    if (!text) return;
    inputEl.value = "";
    addMsg("user", text);
    fetch(apiUrl + "/api/chat/" + businessId, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text, sessionId: sessionId }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (res) {
        if (res.success && res.data) {
          sessionId = res.data.sessionId;
          localStorage.setItem("aistaff_session_" + businessId, sessionId);
          addMsg("assistant", res.data.reply);
        } else {
          addMsg("assistant", "Sorry, something went wrong.");
        }
      })
      .catch(function () {
        addMsg("assistant", "Unable to connect.");
      });
  }

  sendBtn.onclick = send;
  inputEl.onkeydown = function (e) {
    if (e.key === "Enter") send();
  };
})();
