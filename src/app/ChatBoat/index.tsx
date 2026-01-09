import React, { useRef, useState, useEffect } from "react";
import ChatBot, { Flow, Params } from "react-chatbotify";
import { FaCommentDots, FaTimes } from "react-icons/fa";
import Icon1 from "/favicon.png";
import { useAuth } from "../modules/auth";
import { isoDate } from "valibot";
import { useAiChatBoatQuestionNaswer } from "../api/lookup/api";
import { setUpPayload } from "./chatBoatHelper";

const styles: {
  chatContainer: React.CSSProperties;
  chatButton: React.CSSProperties;
} = {
  chatContainer: {
    position: "fixed",
    bottom: "50px",
    right: "20px",
    backgroundColor: "white",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.1)",
    borderRadius: "10px",
    overflow: "hidden",
    zIndex: 1000,
  },
  chatButton: {
    position: "fixed",
    bottom: "10px",
    right: "70px",
    width: "50px",
    height: "50px",
    backgroundColor: "#491d8d",
    borderRadius: "50%",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 1001,
  },
};

const MyChatBot = () => {
  const { currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showGoodbye, setShowGoodbye] = useState(false);
  const { mutateAsync: LoadChatBoat } = useAiChatBoatQuestionNaswer();

  const toggleChat = () => {
    if (!isOpen) {
      setShowGoodbye(false);
    }
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    LoadChatBoat({ data: setUpPayload });
  }, []);

  useEffect(() => {
    if (showGoodbye && isOpen) {
      console.log("Goodbye message displayed, will close in 2 seconds...");
      const timer = setTimeout(() => {
        console.log("Auto-closing chat...");
        setIsOpen(false);
        setShowGoodbye(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [showGoodbye, isOpen]);

  // Function to convert URLs to clickable links (returns HTML string)
  const convertUrlsToLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.replace(
      urlRegex,
      '<a href="$1" target="_blank" rel="noopener noreferrer" style="color: #007bff; text-decoration: underline; font-weight: 500;">📄 Click here to view</a>',
    );
  };

  // Function to call your API with user input
  const fetchAIResponse = async (userInput: string) => {
    try {
      const payload = {
        type: "ping",
        payload: {
          id: 0,
          query: `[userQuestion] ${userInput}`,
        },
      };

      const response = await LoadChatBoat({ data: payload });
      const reply =
        response.reply || "I'm sorry, I couldn't process your request.";

      // Convert URLs to clickable links and return HTML string
      return convertUrlsToLinks(reply);
    } catch (error) {
      console.error("API Error:", error);
      return "I'm experiencing some technical difficulties. Please try again later.";
    }
  };

  const flow: Flow = {
    start: {
      message: showGoodbye
        ? "Goodbye! Feel free to come back if you have more questions."
        : `Hi ${currentUser?.firstName} ${currentUser?.lastName}, How can I help you today?`,
      path: showGoodbye ? "start" : "conversation",
      chatDisabled: showGoodbye,
      function: (params: Params) => {
        if (showGoodbye) {
          console.log("Goodbye message is being displayed...");
          return;
        }
        return { path: "conversation" };
      },
    },

    conversation: {
      message: async (params: Params) => {
        const input = params.userInput.toLowerCase().trim();

        // Check for end chat commands
        if (
          input.includes("end chat") ||
          input.includes("goodbye") ||
          input.includes("bye")
        ) {
          setShowGoodbye(true);
          return "Goodbye! Feel free to come back if you have more questions.";
        }

        // Check for help commands
        if (input.includes("help") || input === "?") {
          return "Here's how I can help you:\n\n• Answer questions about our services\n• Provide support information\n• Connect you with our team\n\nWhat would you like to know? (Type 'end chat' to close)";
        }

        // Call your AI API for regular conversation
        const aiResponse = await fetchAIResponse(params.userInput);
        return aiResponse;
      },
      path: "conversation",
      function: (params: Params) => {
        const input = params.userInput.toLowerCase().trim();

        if (
          input.includes("end chat") ||
          input.includes("goodbye") ||
          input.includes("bye")
        ) {
          setShowGoodbye(true);
          return { path: "start" };
        }

        // Continue conversation
        return { path: "conversation" };
      },
    },
  };

  return (
    <>
      {isOpen && (
        <div style={styles.chatContainer}>
          <ChatBot
            flow={flow}
            settings={{
              general: { embedded: true },
              chatHistory: { disabled: false }, // Enable chat history for better UX
              botBubble: {
                dangerouslySetInnerHtml: true, // Enable HTML rendering for clickable links
              },
              header: {
                title: (
                  <div style={{ marginTop: "-10px" }}>
                    <span className="fs-1 fw-600">Terra</span>
                    <p className="fs-6 m-0 p-0">AI Assistant By Redwoods.ai</p>
                  </div>
                ),
                avatar: Icon1,
                closeChatIcon: FaTimes,
              },
              footer: {
                text: (
                  <span className="fs-6">
                    Powered By{" "}
                    <a target="blank" href="https://redwoods.ai/#/home">
                      <img src={Icon1} alt="icon" />
                    </a>{" "}
                    Redwoods
                  </span>
                ),
              },
            }}
          />
        </div>
      )}

      <button onClick={toggleChat} style={styles.chatButton}>
        <FaCommentDots size={24} color="white" />
      </button>
    </>
  );
};

export default MyChatBot;
