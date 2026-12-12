'use client';

// Import React state hook to open/close chat and store messages
import { useState } from 'react';

// Type for a single chat message
type Message = {
  // Message sender: the shopper or the assistant
  role: 'user' | 'assistant';
  // Message text shown in the chat window
  text: string;
};

// Reply text chosen for a shopper message
function getReply(text: string): string {
  // Lowercase copy of the message for simple keyword matching
  const message = text.toLowerCase();
  // Greeting reply
  if (message.includes('hello') || message.includes('hi')) return 'Hello! Welcome to Glow Beauty. How can I help you today?';
  // Price question reply
  if (message.includes('price') || message.includes('cost')) return 'Our best sellers start from Rs.1000. You can see all prices on the Products page.';
  // Product question reply
  if (message.includes('product') || message.includes('lipstick') || message.includes('cream') || message.includes('shampoo')) return 'We have Face Cream, Lipstick, Shampoo and Lotion in Best Selling Products. Check the Products page for more.';
  // Delivery question reply
  if (message.includes('delivery') || message.includes('deliver')) return 'Delivery is available for all orders. Please place your order from the Products page.';
  // Order question reply
  if (message.includes('order')) return 'You can place an order from the Products page, and track it on the Orders page.';
  // Default reply for any other question
  return 'Thank you for your message. Please visit the Products page or call us at +1 234 567 890 for more help.';
}

// Floating AI chatbot widget rendered on every page from the root layout
export default function ChatBot() {
  // State that controls whether the chat popup is open
  const [isOpen, setIsOpen] = useState(false);
  // State that stores all chat messages, starting with a welcome message
  const [messages, setMessages] = useState<Message[]>([
    // First assistant message shown when the chat opens
    { role: 'assistant', text: 'Hi! Welcome to Glow Beauty. How can I help you today?' },
  ]);
  // State for the text typed in the message input box
  const [input, setInput] = useState('');

  // Send the typed message and append the assistant reply
  const handleSend = (e: React.FormEvent) => {
    // Prevent the form from reloading the page
    e.preventDefault();
    // Stop here if the input box is empty
    if (!input.trim()) return;
    // Save the shopper message text
    const text = input.trim();
    // Add the shopper message to the chat
    setMessages((prev) => [...prev, { role: 'user', text }]);
    // Add the assistant reply to the chat
    setMessages((prev) => [...prev, { role: 'assistant', text: getReply(text) }]);
    // Clear the input box ready for the next message
    setInput('');
  };

  // Render the floating button and the optional chat popup
  return (
    <>
      {/* Chat popup window shown only when the popup is open */}
      {isOpen && (
        // Popup below the button: fixed bottom right, white, rounded, shadow, high stacking order
        <div className="fixed bottom-[92px] right-[20px] z-[9999] w-[320px] max-w-[calc(100vw-40px)] h-[420px] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Pink popup header with the assistant title and close button */}
          <div className="bg-pink-600 text-white px-4 py-3 flex items-center justify-between">
            {/* Assistant name shown in the popup header */}
            <span className="font-semibold">Glow Beauty Assistant</span>
            {/* Close button that hides the popup again */}
            <button type="button" aria-label="Close chat" onClick={() => setIsOpen(false)} className="text-white text-xl leading-none hover:text-pink-200">
              ×
            </button>
          </div>

          {/* Scrollable messages area with white background */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-white flex flex-col">
            {/* One bubble per message, pink for the shopper, light pink for the assistant */}
            {messages.map((msg, index) => (
              // Message bubble aligned right for the shopper and left for the assistant
              <div key={index} className={msg.role === 'user' ? 'self-end max-w-[80%] bg-pink-600 text-white text-sm px-3 py-2 rounded-xl rounded-br-sm' : 'self-start max-w-[80%] bg-pink-50 text-gray-800 text-sm px-3 py-2 rounded-xl rounded-bl-sm'}>
                {msg.text}
              </div>
            ))}
          </div>

          {/* Message input form pinned to the bottom of the popup */}
          <form onSubmit={handleSend} className="border-t border-gray-200 p-3 flex gap-2 bg-white">
            {/* Text input for typing a new message */}
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message..." className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-full text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500" />
            {/* Pink Send button that submits the message form */}
            <button type="submit" className="px-4 py-2 bg-pink-600 text-white rounded-full text-sm font-medium hover:bg-pink-700 transition-colors">
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating pink circle chat button fixed at the bottom right of every page */}
      <button type="button" aria-label="Chat with Glow Beauty Assistant" onClick={() => setIsOpen((prev) => !prev)} className="fixed bottom-[20px] right-[20px] z-[9999] w-[60px] h-[60px] rounded-full bg-pink-600 text-white shadow-lg flex items-center justify-center hover:bg-pink-700 transition-colors">
        {/* Chat bubble icon, or a close icon while the popup is open */}
        {isOpen ? (
          // Close icon shown while the chat popup is open
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        ) : (
          // Chat icon shown while the chat popup is closed
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
        )}
      </button>
    </>
  );
}
