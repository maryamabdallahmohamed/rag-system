import type {
    AssistantResponse,
    Session,
    ChatHistoryResponse,
    ChatHistoryAllResponse,
    UploadResponse,
    CreateSessionRequest,
    UpdateSessionRequest,
} from "@/app/types/api";

// Re-export types for convenience
export type {
    AssistantResponse,
    Session,
    ChatHistoryResponse,
    ChatHistoryAllResponse,
    UploadResponse,
    CreateSessionRequest,
    UpdateSessionRequest,
};

const API_BASE_URL = "http://localhost:8000";

/**
 * API Service for Educational RAG System
 * Centralized service for all backend API calls
 */

// ============================================================================
// Assistant API
// ============================================================================

/**
 * Send a message or audio to the assistant
 * @param sessionId - Current session ID
 * @param message - Optional text message
 * @param audioFile - Optional audio file (for voice input)
 * @returns Assistant response with potential image data
 */
export async function sendMessage(
    sessionId: string | null,
    message?: string,
    audioFile?: Blob
): Promise<AssistantResponse> {
    const formData = new FormData();

    if (sessionId) {
        formData.append("session_id", sessionId);
    }

    if (message) {
        formData.append("message", message);
    }

    if (audioFile) {
        formData.append("audio_file", audioFile, "recording.webm");
    }

    const response = await fetch(`${API_BASE_URL}/api/assistant`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Assistant API error: ${response.statusText}`);
    }

    return response.json();
}

// ============================================================================
// Text-to-Speech API
// ============================================================================

/**
 * Convert text to speech and return audio URL
 * @param text - Text to convert to speech
 * @returns Blob URL for audio playback
 */
export async function textToSpeech(text: string): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/tts/speak`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
    });

    if (!response.ok) {
        throw new Error(`TTS API error: ${response.statusText}`);
    }

    const audioBlob = await response.blob();
    return URL.createObjectURL(audioBlob);
}

// ============================================================================
// Session Management API
// ============================================================================

/**
 * Create a new chat session
 * @param metadata - Optional metadata for the session
 * @returns Created session details
 */
export async function createSession(
    metadata?: Record<string, any>
): Promise<Session> {
    const response = await fetch(`${API_BASE_URL}/api/sessions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ metadata: metadata || {} }),
    });

    if (!response.ok) {
        throw new Error(`Create session error: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Get session details by ID
 * @param sessionId - Session UUID
 * @returns Session details
 */
export async function getSession(sessionId: string): Promise<Session> {
    const response = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}`);

    if (!response.ok) {
        throw new Error(`Get session error: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Update session metadata
 * @param sessionId - Session UUID
 * @param metadata - Updated metadata
 * @returns Updated session details
 */
export async function updateSession(
    sessionId: string,
    metadata: Record<string, any>
): Promise<Session> {
    const response = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ metadata }),
    });

    if (!response.ok) {
        throw new Error(`Update session error: ${response.statusText}`);
    }

    return response.json();
}

// ============================================================================
// Chat History API
// ============================================================================

/**
 * Get chat history for a specific session
 * @param sessionId - Session UUID
 * @param limit - Maximum number of items to return (default: 100)
 * @param offset - Number of items to skip (default: 0)
 * @returns Chat history for the session
 */
export async function getChatHistory(
    sessionId: string,
    limit: number = 100,
    offset: number = 0
): Promise<ChatHistoryResponse> {
    const response = await fetch(
        `${API_BASE_URL}/api/chat-history/${sessionId}?limit=${limit}&offset=${offset}`
    );

    if (!response.ok) {
        throw new Error(`Get chat history error: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Get all chat history across all sessions
 * @param limit - Maximum number of items to return (default: 100)
 * @param offset - Number of items to skip (default: 0)
 * @returns All chat history items
 */
export async function getAllChatHistory(
    limit: number = 100,
    offset: number = 0
): Promise<ChatHistoryAllResponse> {
    const response = await fetch(
        `${API_BASE_URL}/api/chat-history/?limit=${limit}&offset=${offset}`
    );

    if (!response.ok) {
        throw new Error(`Get all chat history error: ${response.statusText}`);
    }

    return response.json();
}

// ============================================================================
// Upload API
// ============================================================================

/**
 * Upload a document for processing
 * @param file - File to upload
 * @param sessionId - Optional session ID to associate with upload
 * @returns Upload response
 */
export async function uploadDocument(
    file: File,
    sessionId?: string
): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    if (sessionId) {
        formData.append("session_id", sessionId);
    }

    const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Upload error: ${response.statusText}`);
    }

    return response.json();
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Check if assistant response contains an image
 * @param response - Assistant API response
 * @returns True if response contains base64 image data
 */
export function hasImage(response: AssistantResponse): boolean {
    console.log('[hasImage] Checking response for image:', JSON.stringify(response, null, 2));

    // Check multiple possible locations for image data
    const hasDirectImage = !!(response.result?.image && response.result.image.length > 0);
    const hasNestedImage = !!(response.result?.result?.image && response.result.result.image.length > 0);
    const hasImageInData = !!(response.result?.data?.image && response.result.data.image.length > 0);

    console.log('[hasImage] Direct image:', hasDirectImage);
    console.log('[hasImage] Nested image:', hasNestedImage);
    console.log('[hasImage] Data image:', hasImageInData);

    const result = hasDirectImage || hasNestedImage || hasImageInData;
    console.log('[hasImage] Final result:', result);

    return result;
}

/**
 * Extract base64 image from assistant response
 * @param response - Assistant API response
 * @returns Base64 image string with data URI prefix or null
 */
export function extractImage(response: AssistantResponse): string | null {
    console.log('[extractImage] Attempting to extract image from response');

    // Try multiple possible locations for image data
    let base64Data: string | null = null;

    if (response.result?.image && response.result.image.length > 0) {
        console.log('[extractImage] Found image at result.image');
        base64Data = response.result.image;
    } else if (response.result?.result?.image && response.result.result.image.length > 0) {
        console.log('[extractImage] Found image at result.result.image');
        base64Data = response.result.result.image;
    } else if (response.result?.data?.image && response.result.data.image.length > 0) {
        console.log('[extractImage] Found image at result.data.image');
        base64Data = response.result.data.image;
    }

    if (!base64Data) {
        console.log('[extractImage] No image data found in response');
        return null;
    }

    // Add data URI prefix if not already present
    if (base64Data.startsWith('data:')) {
        console.log('[extractImage] Image already has data URI prefix');
        return base64Data;
    }

    const result = `data:image/png;base64,${base64Data}`;
    console.log('[extractImage] Added data URI prefix, image length:', result.length);
    return result;
}
