// HTML and CSS assets for Cloudflare Workers
// These are served directly since Workers can't easily serve static files from disk

export const fireHTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Fire</title>
    <link rel="stylesheet" type="text/css" href="/styles.css" />
    <link
      rel="stylesheet"
      href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css"
    />
  </head>
  <body>
    <div class="container">
      <h1>Fire</h1>
      <form id="create-note-form">
        <textarea
          id="note-content"
          name="note-content"
          placeholder="Enter Note Content"
        ></textarea>
        <button type="submit">Submit</button>
      </form>
      <div class="response-container" style="display: none">
        <div id="response-message"></div>
        <button id="copy-button" onclick="copyContent()">
          <i class="far fa-copy"></i>
        </button>
      </div>
      <div id="notification">Content copied to clipboard</div>
    </div>
    <script>
      async function generateKey() {
        return await crypto.subtle.generateKey(
          { name: "AES-GCM", length: 256 },
          true,
          ["encrypt", "decrypt"]
        )
      }
      async function encryptContent(content, key) {
        const encoder = new TextEncoder()
        const data = encoder.encode(content)
        const iv = crypto.getRandomValues(new Uint8Array(12))
        const encryptedData = await crypto.subtle.encrypt(
          { name: "AES-GCM", iv: iv },
          key,
          data
        )
        const combined = new Uint8Array(iv.length + encryptedData.byteLength)
        combined.set(iv, 0)
        combined.set(new Uint8Array(encryptedData), iv.length)
        return btoa(String.fromCharCode(...combined))
      }
      async function keyToString(key) {
        const exported = await crypto.subtle.exportKey("raw", key)
        const exportedKeyBuffer = new Uint8Array(exported)
        return btoa(String.fromCharCode(...exportedKeyBuffer))
      }
      document.getElementById("create-note-form").addEventListener("submit", async function (event) {
        event.preventDefault()
        const content = document.getElementById("note-content").value.trim()
        const baseUrl = ""
        try {
          const key = await generateKey()
          const encryptedContent = await encryptContent(content, key)
          const response = await fetch(baseUrl + "/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: encryptedContent }),
          })
          if (response.ok) {
            const data = await response.json()
            const noteId = data.noteId
            const keyString = await keyToString(key)
            const shareUrl = window.location.origin + "/forget?noteId=" + noteId + "#" + keyString
            document.getElementById("response-message").textContent = shareUrl
            document.querySelector(".response-container").style.display = "flex"
          } else {
            document.getElementById("response-message").textContent = "Failed to create note."
            document.querySelector(".response-container").style.display = "flex"
          }
        } catch (error) {
          console.error("Error creating note:", error)
          document.getElementById("response-message").textContent = "An error occurred while creating the note."
          document.querySelector(".response-container").style.display = "flex"
        }
      })
      function copyContent() {
        const noteContent = document.getElementById("response-message").textContent
        navigator.clipboard.writeText(noteContent)
          .then(() => showNotification())
          .catch(error => console.error("Error copying content:", error))
      }
      function showNotification() {
        const notification = document.getElementById("notification")
        notification.style.display = "block"
        setTimeout(() => { notification.style.display = "none" }, 3000)
      }
    </script>
  </body>
</html>`;

export const forgetHTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Forget</title>
    <link rel="stylesheet" type="text/css" href="/styles.css" />
    <link
      rel="stylesheet"
      href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css"
    />
  </head>
  <body>
    <div class="container">
      <h1>Forget</h1>
      <div class="response-container" style="display: none">
        <div id="note-content"></div>
        <button id="copy-button" onclick="copyContent()">
          <i class="far fa-copy"></i>
        </button>
      </div>
      <div id="notification">Content copied to clipboard</div>
    </div>
    <script>
      async function stringToKey(keyString) {
        const keyBuffer = Uint8Array.from(atob(keyString), c => c.charCodeAt(0))
        return await crypto.subtle.importKey("raw", keyBuffer,
          { name: "AES-GCM", length: 256 },
          true, ["encrypt", "decrypt"]
        )
      }
      async function decryptContent(encryptedBase64, key) {
        const combined = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0))
        const iv = combined.slice(0, 12)
        const encryptedData = combined.slice(12)
        const decryptedData = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: iv },
          key,
          encryptedData
        )
        const decoder = new TextDecoder()
        return decoder.decode(decryptedData)
      }
      function getParameterByName(name, url) {
        if (!url) url = window.location.href
        name = name.replace(/[\\[\\]]/g, "\\\\$&")
        var regex = new RegExp("[?&]" + name + "(=([^&#]*)|&|#|$)"),
          results = regex.exec(url)
        if (!results) return null
        if (!results[2]) return ""
        return decodeURIComponent(results[2].replace(/\\+/g, " "))
      }
      async function retrieveAndDecryptNote() {
        const baseUrl = ""
        const noteId = getParameterByName("noteId")
        const keyString = window.location.hash.substring(1)
        if (!noteId) {
          document.getElementById("note-content").textContent = "Note ID not found in URL."
          document.querySelector(".response-container").style.display = "flex"
          return
        }
        if (!keyString) {
          document.getElementById("note-content").textContent = "Encryption key not found in URL. The link may be incomplete."
          document.querySelector(".response-container").style.display = "flex"
          return
        }
        try {
          const response = await fetch(baseUrl + "/note/" + noteId)
          if (!response.ok) throw new Error("Failed to retrieve note.")
          const data = await response.json()
          const encryptedContent = data.content
          const key = await stringToKey(keyString)
          const noteContent = await decryptContent(encryptedContent, key)
          document.getElementById("note-content").textContent = noteContent
          document.querySelector(".response-container").style.display = "flex"
          document.getElementById("copy-button").style.display = "inline"
        } catch (error) {
          console.error("Error retrieving or decrypting note:", error)
          document.getElementById("note-content").textContent = "Note not found, already read, or decryption failed."
          document.querySelector(".response-container").style.display = "flex"
        }
      }
      retrieveAndDecryptNote()
      function copyContent() {
        const noteContent = document.getElementById("note-content").textContent
        navigator.clipboard.writeText(noteContent)
          .then(() => showNotification())
          .catch(error => console.error("Error copying content:", error))
      }
      function showNotification() {
        const notification = document.getElementById("notification")
        notification.style.display = "block"
        setTimeout(() => { notification.style.display = "none" }, 3000)
      }
    </script>
  </body>
</html>`;

export const stylesCSS = `body {
  font-family: Arial, sans-serif;
  background-color: #121212;
  color: #fff;
  margin: 0;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.container {
  width: 80%;
  max-width: 400px;
  text-align: center;
}

h1 {
  margin-bottom: 20px;
}

textarea {
  width: 100%;
  height: 100px;
  padding: 10px;
  margin-bottom: 20px;
  border: none;
  border-radius: 5px;
  background-color: #333;
  color: #fff;
  font-size: 16px;
}

button {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  background-color: #007bff;
  color: #fff;
  font-size: 16px;
  cursor: pointer;
}

button:hover {
  background-color: #0056b3;
}

.response-container {
  margin-top: 20px;
  padding: 20px;
  border-radius: 5px;
  background-color: #333;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

#response-message {
  flex-grow: 1;
}

#note-content {
  flex-grow: 1;
}

#copy-button {
  background-color: transparent;
  border: none;
  color: #fff;
  cursor: pointer;
  margin-left: 10px;
}

#copy-button:hover {
  color: #007bff;
}

#notification {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgb(18, 148, 87);
  color: #fff;
  padding: 10px 20px;
  border-radius: 5px;
  text-align: center;
  display: none;
}`;
