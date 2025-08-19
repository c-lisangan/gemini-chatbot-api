const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
chatBox.classList.add('chat-box');

let thinkingMessage = null; // Store the "Thinking..." message element

form.addEventListener('submit', function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat box
  appendMessage('user', userMessage);
  input.value = '';

  // Add "Thinking..." message and store it
  thinkingMessage = appendMessage('bot', 'Gemini is thinking...');

  // Send message to backend
  sendMessageToBackend(userMessage);
});


function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  scrollToBottom();
  return msg;
}

function sendMessageToBackend(message) {
  fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ message: [{ role: 'user', content: message }] }) // Message is now an array
  })
    .then(response => response.json())
    .then(data => {
      if (data && data.result) {
        // Replace "Thinking..." message with actual response
        thinkingMessage.textContent = data.result;
      } else {
        handleError('Sorry, no response received.');
      }
    })
    .catch(error => {
      console.error('Error:', error);
      handleError('Failed to get response from server.');
    });
}

function handleError(errorMessage) {
  if (thinkingMessage) thinkingMessage.textContent = errorMessage;
}

function scrollToBottom() {
  chatBox.scrollTop = chatBox.scrollHeight;
}
