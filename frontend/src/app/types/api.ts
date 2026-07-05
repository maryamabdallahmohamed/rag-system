// API Response Types

export interface AssistantResponse {
    message: string;
    route: {
        action_type?: string;
        action_confidence?: number;
        action_details?: string;
        query_route?: string;
    };
    result: {
        status?: string;
        page_number?: number;
        image?: string; // base64 encoded image
        action?: string;
        route?: string; // For query responses: "qa" | "summarization" | "agents"
        result?: {
            content?: string; // Markdown content for query responses
            [key: string]: any;
        };
        content?: string; // Direct content field (alternative structure)
        [key: string]: any;
    };
    service: string;
}

export interface Session {
    session_id: string;
    created_at: string;
    updated_at?: string;
    metadata?: Record<string, any>;
}

export interface ChatHistoryItem {
    id: string;
    user_query: string;
    ai_response: string;
    created_at: string;
    session_id?: string;
}

export interface ChatHistoryResponse {
    session_id: string;
    total: number;
    items: ChatHistoryItem[];
}

export interface ChatHistoryAllResponse {
    total: number;
    items: ChatHistoryItem[];
}

export interface UploadResponse {
    status: string;
    filename: string;
    service: string;
}

export interface TTSRequest {
    text: string;
}

export interface CreateSessionRequest {
    metadata?: Record<string, any>;
}

export interface UpdateSessionRequest {
    metadata: Record<string, any>;
}
