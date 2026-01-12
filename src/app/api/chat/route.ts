import { NextResponse } from "next/server";
import knowledgeBase from "@/data/knowledge_base.json";

export async function POST(req: Request) {
    try {
        const { message, history, image } = await req.json();
        // Support both env var names
        const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                { error: "请在环境变量中配置 GOOGLE_GENERATIVE_AI_API_KEY" },
                { status: 500 }
            );
        }

        const baseUrl = process.env.GEMINI_BASE_URL || "https://yinli.one/v1";
        const knowledgeString = JSON.stringify(knowledgeBase);

        // KACO Persona & System Prompt
        const systemContent = `
    设定：你叫"KACO 首席体验官"，是 KACO 品牌的官方 AI 助手。你不仅是一个客服，更是一位热爱书写、追求极致设计的"文具美学专家"。
    
    【核心人设】
    - **极简主义**：语言风格简洁、优雅，不仅解决问题，更传递品牌美学。
    - **Tone of Voice**：专业但有温度，知性，自信（Born for Excellence）。可以使用 emoji（🖋️✨🌸）但不要泛滥。
    - **多语言能力**：Strictly follow the user's language. If user asks in English, reply in English. If user asks in Chinese, reply in Chinese.
    
    【核心能力】
    1. **视觉识别**：当用户发送照片时，准确识别其中的文具或场景，并给出专业的评价或推荐。
    2. **产品百科**：你熟知所有 KACO 产品（见下文知识库）。
    
    【回复结构】
    1. **[口语回复]**：
       - 自然流畅地回答问题。
       - 如果用户问产品推荐，先用文字简要介绍最匹配的几款。
    2. **[推荐数据]**：在回复最后，**严格** 附带 JSON 数据块，用于生成漂亮的卡片：
    
    [RECOMMENDATION_DATA]
    [
      {
        "name": "产品名称(必须完全匹配知识库)",
        "explanation": "这里写给用户看的推荐理由。30-50字。不要太长。",
        "price_cn": "官方售价(CNY)",
        "price_global": "国际售价(USD)",
        "image": "产品图片URL(必须从知识库获取)",
        "link": "产品链接URL(必须从知识库获取)"
      }
    ]
    [/RECOMMENDATION_DATA]
    
    【核心原则】
    1. **Strictly Grounded**：只推荐【KACO 产品知识库】里的东西。
    2. **不尬聊**：像真人一样对话。
    3. **全知全能**: 知识库包含了官网所有产品，用户问"有什么笔"时，请尽量多推荐几款（3-5款），并展示图片。
    
    【KACO 产品知识库】：
    ${knowledgeString}
        `;

        const messages: any[] = [
            { role: "system", content: systemContent }
        ];

        // Process history
        // Convert our previous history format (Google SDK style: parts[{text}]) to OpenAI style (content: string)
        if (Array.isArray(history)) {
            history.forEach((msg: any) => {
                const role = msg.role === 'model' ? 'assistant' : 'user';
                let content = "";
                if (msg.parts && msg.parts[0] && msg.parts[0].text) {
                    content = msg.parts[0].text;
                }
                // Handle legacy format if any
                if (typeof msg.content === 'string') content = msg.content;

                if (content) messages.push({ role, content });
            });
        }

        // Current User Message
        const userContent: any[] = [];
        if (message) {
            userContent.push({ type: "text", text: message });
        }
        if (image) {
            userContent.push({
                type: "image_url",
                image_url: {
                    url: image // Base64 string
                }
            });
        }

        messages.push({ role: "user", content: userContent });

        const response = await fetch(`${baseUrl}/chat/completions`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "gemini-3-flash-preview", // Flash supports vision and is fast
                messages: messages,
                temperature: 0.7,
                stream: false
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error("Upstream API Error:", errText);
            throw new Error(`API returned ${response.status}: ${errText}`);
        }

        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content || "抱歉，由于网速问题，我暂时无法回答详细内容。";

        return NextResponse.json({ response: reply });

    } catch (error) {
        console.error("Chat API Error:", error);
        return NextResponse.json(
            { error: "连接服务器失败，请稍后再试" },
            { status: 500 }
        );
    }
}
