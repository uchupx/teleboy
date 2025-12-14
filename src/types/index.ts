import { Context } from 'telegraf';

export interface BotContext extends Context {
    session?: {
        waitingForResponse?: boolean;
    };
}

export interface ToolResult {
    toolName: string;
    args: any;
    status: string;
}

export interface ToolCallData {
    toolName: string;
    args: any;
}

// Callback function types
export type AICallback = (response: string, opt: Record<string, string> | null) => void;
export type AIProgressCallback = (progress: string, step: number) => void;
export type AIErrorCallback = (error: Error) => void;

// AI Service options with callbacks
export interface AIServiceOptions {
    onProgress?: AIProgressCallback;
    onComplete?: AICallback;
    onError?: AIErrorCallback;
    onReasoning?: AICallback;
}

// Function argument examples
export interface FunctionArgs {
    prompt: string;
    callback?: AICallback;
    options?: AIServiceOptions;
}

// Example of function with multiple callback parameters
export type MultiCallbackFunction = (
    data: any,
    onSuccess: (result: any) => void,
    onError: (error: Error) => void,
    onProgress?: (progress: number) => void
) => void;
