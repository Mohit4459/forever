
import React, { useState, useContext, useEffect, useRef } from "react";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";

const Chatbot = () => {

    const { backendUrl, currency, navigate } = useContext(ShopContext);

    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const [messages, setMessages] = useState([
        {
            role: "bot",
            text: "Hi! Welcome to ForEver. I'm your AI shopping assistant. How can I help you today?",
            products: []
        }
    ]);

    const messagesEndRef = useRef(null);

    // Automatically scroll to the latest message
    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({
                behavior: "smooth"
            });
        }
    }, [messages, loading, isOpen]);

    // Send customer message to backend
    const sendMessage = async (text = input) => {

        const message = text.trim();

        if (!message || loading) return;

        setMessages(prev => [
            ...prev,
            {
                role: "user",
                text: message
            }
        ]);

        setInput("");
        setLoading(true);

        try {

            const response = await axios.post(
                backendUrl + "/api/chat/message",
                { message }
            );

            if (response.data.success) {

                setMessages(prev => [
                    ...prev,
                    {
                        role: "bot",
                        text: response.data.reply,
                        products: response.data.products || []
                    }
                ]);

            } else {
                throw new Error(response.data.message);
            }

        } catch (error) {

            console.error("Chatbot error:", error.message);

            setMessages(prev => [
                ...prev,
                {
                    role: "bot",
                    text: error.response?.data?.message ||
                        "Sorry! Something went wrong. Please try again.",
                    products: []
                }
            ]);

        } finally {
            setLoading(false);
        }
    };

    const suggestions = [
        "Men's topwear under $50",
        "Show bestselling products",
        "Women's winterwear"
    ];

    return (

        <div className="fixed bottom-5 right-5 z-50">

            {/* Floating chatbot button */}

            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    aria-label="Open shopping assistant"
                    className="bg-black text-white w-14 h-14
                    rounded-full shadow-xl text-2xl
                    hover:scale-110 transition-transform"
                >
                    💬
                </button>
            )}

            {/* Chatbot window */}

            {isOpen && (

                <div className="w-[350px] max-w-[calc(100vw-40px)]
                    h-[520px] max-h-[calc(100dvh-40px)]
                    bg-white rounded-xl shadow-2xl border
                    flex flex-col overflow-hidden">

                    {/* Header */}

                    <div className="bg-black text-white
                        p-4 flex justify-between items-center">

                        <div>
                            <h2 className="font-semibold text-lg">
                                FOREVER AI.
                            </h2>

                            <p className="text-xs text-gray-300">
                                Your personal fashion assistant
                            </p>
                        </div>

                        <button
                            onClick={() => setIsOpen(false)}
                            aria-label="Close shopping assistant"
                            className="text-xl"
                        >
                            ✕
                        </button>

                    </div>

                    {/* Chat messages */}

                    <div className="flex-1 overflow-y-auto
                        p-3 space-y-4 bg-gray-50">

                        {messages.map((message, index) => (

                            <div
                                key={index}
                                className={`flex ${
                                    message.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                                }`}
                            >

                                <div className={`max-w-[90%]
                                    rounded-xl p-3 text-sm ${
                                    message.role === "user"
                                    ? "bg-black text-white"
                                    : "bg-white border text-gray-800"
                                }`}>

                                    <p className="whitespace-pre-wrap">
                                        {message.text}
                                    </p>

                                    {/* Product recommendations */}

                                    {message.products?.map(product => (

                                        <div
                                            key={product._id}
                                            onClick={() => {
                                                navigate(
                                                    `/product/${product._id}`
                                                );
                                                setIsOpen(false);
                                            }}
                                            className="flex gap-3
                                            items-center mt-3 p-2
                                            border rounded-lg
                                            cursor-pointer
                                            hover:bg-gray-100"
                                            role="button"
                                            tabIndex={0}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    navigate(
                                                        `/product/${product._id}`
                                                    );
                                                    setIsOpen(false);
                                                }
                                            }}
                                        >

                                            <img
                                                src={product.image?.[0]}
                                                alt={product.name}
                                                className="w-16 h-20
                                                object-cover rounded"
                                            />

                                            <div className="flex-1">

                                                <p className="font-medium">
                                                    {product.name}
                                                </p>

                                                <p className="font-semibold mt-1">
                                                    {currency}{product.price}
                                                </p>

                                                <p className="text-xs
                                                    text-gray-500 mt-1">
                                                    View Product →
                                                </p>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            </div>

                        ))}

                        {/* Loading indicator */}

                        {loading && (

                            <div className="bg-white border
                                rounded-xl p-3 w-fit text-sm
                                text-gray-500 animate-pulse">

                                Finding products for you...

                            </div>

                        )}

                        <div ref={messagesEndRef} />

                    </div>

                    {/* Suggested questions */}

                    {messages.length === 1 && (

                        <div className="flex flex-wrap gap-2 p-2">

                            {suggestions.map((suggestion, index) => (

                                <button
                                    key={index}
                                    disabled={loading}
                                    onClick={() => sendMessage(suggestion)}
                                    className="border rounded-full
                                    px-3 py-1 text-xs
                                    hover:bg-black hover:text-white"
                                >
                                    {suggestion}
                                </button>

                            ))}

                        </div>

                    )}

                    {/* Message input */}

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            sendMessage();
                        }}
                        className="flex gap-2 p-3 border-t"
                    >

                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask your fashion assistant..."
                            maxLength={1000}
                            className="flex-1 min-w-0 border
                            rounded-full px-3 py-2
                            text-sm outline-none"
                        />

                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="bg-black text-white
                            px-4 rounded-full
                            disabled:opacity-50"
                        >
                            ➤
                        </button>

                    </form>

                </div>

            )}

        </div>

    );
};

export default Chatbot;
