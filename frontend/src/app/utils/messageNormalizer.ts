/**
 * Message Normalization Utility
 * 
 * Extracts clean, user-friendly text from API responses that may contain JSON.
 * Prevents users from seeing raw JSON by default.
 */

export interface NormalizedMessage {
    displayText: string;
    hasDebugData: boolean;
    rawData?: any;
}

/**
 * Normalizes an AI response to extract clean displayable text
 * 
 * Priority order for extraction:
 * 1. content
 * 2. answer
 * 3. message
 * 4. text
 * 5. data.summary
 */
export function normalizeMessage(content: string): NormalizedMessage {
    if (!content) {
        return { displayText: '', hasDebugData: false };
    }

    let displayText = content;
    let rawData: any = null;
    let hasDebugData = false;

    // Try to parse as JSON
    let parsedData: any = null;

    // Handle Python dict format (single quotes)
    if (content.trim().startsWith("{'") || content.trim().startsWith('{"')) {
        try {
            const jsonStr = content.replace(/'/g, '"');
            parsedData = JSON.parse(jsonStr);
            hasDebugData = true;
            rawData = parsedData;
        } catch (e) {
            // Not valid JSON, treat as plain text
        }
    }

    // Try parsing as standard JSON
    if (!parsedData && (content.trim().startsWith('{') || content.trim().startsWith('['))) {
        try {
            parsedData = JSON.parse(content);
            hasDebugData = true;
            rawData = parsedData;
        } catch (e) {
            // Not valid JSON, treat as plain text
        }
    }

    // Extract text from parsed JSON
    if (parsedData && typeof parsedData === 'object') {
        // Priority 1: content field
        if (parsedData.content) {
            displayText = parsedData.content;
        }
        // Priority 2: answer field
        else if (parsedData.answer) {
            displayText = parsedData.answer;
        }
        // Priority 3: message field
        else if (parsedData.message) {
            displayText = parsedData.message;
        }
        // Priority 4: text field
        else if (parsedData.text) {
            displayText = parsedData.text;
        }
        // Priority 5: data.summary
        else if (parsedData.data && parsedData.data.summary) {
            displayText = parsedData.data.summary;
        }
        // Fallback: if none of the above, show a helpful message
        else {
            displayText = 'Response received. Use "Show Details" to view the full data.';
        }
    }

    // Clean up the display text
    displayText = cleanText(displayText);

    return {
        displayText,
        hasDebugData,
        rawData,
    };
}

/**
 * Cleans text by removing escape sequences and extra quotes
 */
function cleanText(text: string): string {
    if (typeof text !== 'string') {
        return String(text);
    }

    let cleaned = text;

    // Replace escaped newlines with actual newlines
    cleaned = cleaned.replace(/\\n/g, '\n');

    // Replace escaped tabs with actual tabs
    cleaned = cleaned.replace(/\\t/g, '\t');

    // Remove surrounding quotes if the entire string is quoted
    if ((cleaned.startsWith('"') && cleaned.endsWith('"')) ||
        (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
        cleaned = cleaned.slice(1, -1);
    }

    // Remove any remaining escape slashes before quotes
    cleaned = cleaned.replace(/\\"/g, '"');
    cleaned = cleaned.replace(/\\'/g, "'");

    return cleaned.trim();
}

/**
 * Checks if content appears to be JSON
 */
export function isLikelyJSON(content: string): boolean {
    if (!content) return false;
    const trimmed = content.trim();
    return (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']')) ||
        trimmed.startsWith("{'");
}

/**
 * Pretty-prints JSON for debugging display
 */
export function formatDebugData(data: any): string {
    try {
        return JSON.stringify(data, null, 2);
    } catch (e) {
        return String(data);
    }
}
