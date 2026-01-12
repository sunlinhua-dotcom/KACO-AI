'use client';

import { useRef, useState, useEffect } from 'react';
import { Send, Sparkles, Image as ImageIcon, X } from 'lucide-react';
import ProductCard from './product-card';
import styles from './chat-interface.module.css';

// Types
interface RecommendationItem {
    name: string;
    explanation: string;
    price_cn: string | number;
    price_global: string | number;
}

interface Message {
    role: 'user' | 'model';
    text: string;
    recommendations?: RecommendationItem[];
    imageUrl?: string;
}

export function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'model', text: '你好呀！我是 KACO 品牌的首席体验官 🖋️\n欢迎来到这里～ 有什么关于书写或设计的问题想聊聊吗？🌸' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        // Use setTimeout to ensure DOM has updated
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const clearSelectedImage = () => {
        setSelectedImage(null);
    };

    const handleSendMessage = async () => {
        if ((!inputValue.trim() && !selectedImage) || isLoading) return;

        const userMessageText = inputValue.trim();
        const currentImage = selectedImage;

        setInputValue('');
        setSelectedImage(null);

        // Add user message to state
        const newMessages = [...messages, {
            role: 'user' as const,
            text: userMessageText,
            imageUrl: currentImage || undefined
        }];
        setMessages(newMessages);

        setIsLoading(true);

        try {
            // Construct history for API
            const history = newMessages.map(m => ({
                role: m.role,
                parts: [{ text: m.text }]
            }));

            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessageText,
                    image: currentImage,
                    history: history
                }),
            });

            const data = await res.json();

            if (data.error) {
                throw new Error(data.error);
            }

            const rawResponse = data.response;
            let displayResponse = rawResponse;
            let recommendations: RecommendationItem[] = [];

            // Parse [RECOMMENDATION_DATA]
            const regex = /\[RECOMMENDATION_DATA\]([\s\S]*?)\[\/RECOMMENDATION_DATA\]/;
            const match = rawResponse.match(regex);

            if (match && match[1]) {
                try {
                    recommendations = JSON.parse(match[1]);
                    displayResponse = rawResponse.replace(regex, '').trim();
                } catch (e) {
                    console.error("Failed to parse recommendations JSON", e);
                }
            }

            setMessages(prev => [...prev, {
                role: 'model',
                text: displayResponse,
                recommendations: recommendations
            }]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'model', text: '哎呀，这边网速有点慢，请稍后再试一下～ 🥺' }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className={styles.chatContainer}>
            {/* Header */}
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.avatarContainer}>
                    {/* KACO Avatar */}
                    <div className={styles.avatar} style={{ background: 'white', border: '1px solid #eee' }}>
                        <img src="/images/kaco-logo.png" alt="KACO Logo" style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
                    </div>
                    <div className={styles.statusDot} />
                </div>
                <div className={styles.headerInfo}>
                    <h1>KACO 首席体验官</h1>
                    <p>
                        <img src="/images/kaco-logo.png" alt="logo" style={{ width: 14, height: 14, objectFit: 'contain', marginRight: 4 }} />
                        Born for Excellence
                    </p>
                </div>
            </div>

            {/* Messages */}
            <div className={styles.messagesWindow}>
                {messages.map((msg, idx) => (
                    <div key={idx} className={`${styles.messageRow} ${msg.role === 'user' ? styles.user : styles.model}`}>
                        {msg.role === 'model' && (
                            <div className={styles.avatar} style={{ width: 32, height: 32, marginRight: 8, alignSelf: 'flex-end', marginBottom: 4, background: 'white', border: '1px solid #eee' }}>
                                <img src="/images/kaco-logo.png" alt="KACO" style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
                            </div>
                        )}
                        <div className={styles.bubble}>
                            {msg.imageUrl && (
                                <div
                                    style={{
                                        width: '120px',
                                        height: '120px',
                                        borderRadius: '8px',
                                        backgroundImage: `url(${msg.imageUrl})`,
                                        backgroundSize: 'cover',
                                        backgroundPosition: 'center',
                                        marginBottom: '8px',
                                        border: '1px solid rgba(0,0,0,0.1)',
                                        cursor: 'pointer',
                                        display: 'block'
                                    }}
                                    title="查看大图"
                                />
                            )}
                            {msg.text && <div className="whitespace-pre-wrap">{msg.text}</div>}
                            {msg.recommendations && msg.recommendations.length > 0 && (
                                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {msg.recommendations.map((item, i) => (
                                        <ProductCard key={i} {...item} />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className={`${styles.messageRow} ${styles.model}`}>
                        <div className={styles.avatar} style={{ width: 32, height: 32, marginRight: 8, alignSelf: 'flex-end', marginBottom: 4, background: 'white', border: '1px solid #eee' }}>
                            <img src="/images/kaco-logo.png" alt="KACO" style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
                        </div>
                        <div className={styles.bubble}>
                            <div className={styles.typingIndicator}>
                                <div className={styles.dot}></div>
                                <div className={styles.dot}></div>
                                <div className={styles.dot}></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className={styles.inputArea}>
                {/* Image Preview Overlay */}
                {selectedImage && (
                    <div className={styles.imagePreviewOverlay}>
                        <div
                            className={styles.previewThumb}
                            style={{ backgroundImage: `url(${selectedImage})` }}
                        />
                        <button onClick={clearSelectedImage} className={styles.closePreview}>
                            <X size={16} />
                        </button>
                    </div>
                )}

                <div className={styles.inputContainer}>
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleImageSelect}
                        style={{ display: 'none' }}
                    />
                    <button
                        className={styles.iconButton}
                        onClick={triggerFileInput}
                        title="上传照片"
                    >
                        <ImageIcon size={20} />
                    </button>

                    <input
                        type="text"
                        className={styles.input}
                        placeholder="咨询一下 KACO 的产品..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isLoading}
                    />
                    <button
                        className={styles.sendButton}
                        onClick={handleSendMessage}
                        disabled={(!inputValue.trim() && !selectedImage) || isLoading}
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}
