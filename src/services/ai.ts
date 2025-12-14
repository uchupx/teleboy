import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import {
    extractReasoningMiddleware,
    generateText,
    wrapLanguageModel,
    ToolResultPart,
} from "ai";
import { config } from "../config";
import { 
    ToolResult, 
    AICallback, 
    AIProgressCallback, 
    AIErrorCallback, 
    AIServiceOptions,
    MultiCallbackFunction
} from "../types";
// @ts-ignore
import markdownEscape from "@types/markdown-escape";
import {telegramMarkdownEscape} from "@yiuayiu/telegram-markdown-escape";
import {log} from '../log';

export class AIService {
    private openai: any;
    private tools: any;
    thinkingMessages = [
    "Thinking... please wait a moment",
    "bruh processing... wait fam 🧠⚡",
    "One sec while I think...",
    "spinning up the hamster wheel... hold up 🐹",
    "Processing your request...",
    "yeet processing thoughts... vibing ✨",
    "Just thinking... hang tight 🔍",
    "Please wait while I analyze...",
    "The algorithm is cooking... stay tuned 🔥",
    "Working on it... super quick ⚡"
];
    private prompt  = ''

    constructor() {
        this.openai = createOpenAICompatible({
            baseURL: config.openai.endpoint,
            apiKey: config.openai.apiKey,
            name: 'z',
        });
    }

    addTools(tools: any, name: string): void {
        if (!this.tools) {
            this.tools = {}
        }

        Object.assign(this.tools, tools);
    }
    private getRandomThinkingMessage () {
        return this.thinkingMessages[Math.floor(Math.random() * this.thinkingMessages.length)];
    }

    addPrompt(val: string):void {
        let defaultPrompt = "Assistant please response in text plain format and please response in bahasa indonesia"
        this.prompt = `${defaultPrompt}
        ${val}`
    }
    getPrompt():string {
        return this.prompt
    }

    addToolResult(val: string):void {
        this.prompt= `
        ${this.prompt}
        
        tool result: ${val}
        `;
    }

    /**
     * Example 1: Simple callback function
     * @param prompt The AI prompt
     * @param callback Simple callback function
     */
    async ask(prompt: string = 'can you search what price BBCA.JK stock today on IDX', callback?: AICallback): Promise<string> {
        const tools = this.tools;

        try {
            const modelWithReasoning = wrapLanguageModel({
                model: this.openai(config.openai.model),
                middleware: extractReasoningMiddleware({ tagName: 'think' }),
            });

            let finalResponse = '';
            let needsToolCall = true;
            let stepCount = 0;

            this.addPrompt(prompt)

            while (needsToolCall) {
                stepCount++;
                let generateTextConfig = {
                    model: modelWithReasoning,
                    prompt: this.prompt,
                    maxOutputTokens: 2000,
                    temperature: 0.7,
                    tools: tools
                }

                if (callback) {
                    callback(this.getRandomThinkingMessage(), null)
                }

                const result = await generateText(generateTextConfig);

                // Callback for reasoning parts
                if (result.reasoning && result.reasoning.length > 0) {
                    result.reasoning.forEach((part, index) => {
                        if (callback) {
                            callback(this.getRandomThinkingMessage(), null);
                        }
                    });
                }

                if (result.toolCalls && result.toolCalls.length > 0) {
                    result.response.messages.forEach(m => {
                        if (m.role == 'tool') {
                            for (const idx in m.content) {
                                const cont = m.content[idx] as ToolResultPart;
                                const val = cont.output.value as any;

                                if (Array.isArray(val.content)) {
                                    const data = val.content as Array<any>;
                                    const result = JSON.stringify(data)

                                    this.addToolResult(result)
                                }
                            }
                        }
                    });
                    
                    log.debug('Making another API call with tool results...');
                } else {
                    // No tool calls, we're done
                    finalResponse = result.text;
                    needsToolCall = false;
                    log.debug('Final response received, no tool calls needed.');
                }
            }

            log.debug('\n=== FINAL RESPONSE ===');
            log.debug(this.escapeMarkdown(finalResponse));

            if (callback) {
                // callback(this.escapeMarkdown(finalResponse), null);
                callback(this.escapeMarkdown(finalResponse), {parse_mode: "MarkdownV2"});
            }

            return finalResponse;
        } catch (error) {
            const err = JSON.stringify(error)
            log.error('AI Service error:', err);
            throw error;
        }
    }

    /**
     * Example 2: Function with multiple callback parameters
     * @param prompt The AI prompt
     * @param onSuccess Success callback
     * @param onError Error callback
     * @param onProgress Optional progress callback
     */
    askWithCallbacks(
        prompt: string,
        onSuccess: (result: string) => void,
        onError: (error: Error) => void,
        onProgress?: (progress: number) => void
    ): void {
        this.ask(prompt)
            .then(result => {
                onSuccess(result);
            })
            .catch(error => {
                onError(error);
            });
    }

    /**
     * Example 3: Function with options object containing callbacks
     * @param prompt The AI prompt
     * @param options Options object with various callbacks
     */
    async askWithOptions(prompt: string, options?: AIServiceOptions): Promise<string> {
        try {
            if (options?.onProgress) {
                options.onProgress('Starting AI processing...', 0);
            }

            const result = await this.ask(prompt, (response) => {
                if (options?.onReasoning) {
                    options.onReasoning(response, null);
                }
            });

            if (options?.onProgress) {
                options.onProgress('AI processing complete', 100);
            }

            if (options?.onComplete) {
                options.onComplete(result, null);
            }

            return result;
        } catch (error) {
            if (options?.onError) {
                options.onError(error as Error);
            }
            throw error;
        }
    }

    /**
     * Example 4: Function that accepts a callback function as an argument
     * @param data Any data to process
     * @param processor Callback function to process the data
     */
    processDataWithCallback<T, R>(data: T, processor: (data: T) => R): R {
        return processor(data);
    }

    /**
     * Example 5: Higher-order function that returns a function with callback
     * @param callback The callback to wrap
     * @returns A new function that uses the callback
     */
    createCallbackWrapper(callback: AICallback): (message: string) => void {
        return (message: string) => {
            console.log('Wrapper: Processing message...');
            callback(message, null);
            console.log('Wrapper: Message processed');
        };
    }

    /**
     * Example 6: Function with array of callbacks
     * @param prompt The AI prompt
     * @param callbacks Array of callback functions
     */
    async askWithMultipleCallbacks(prompt: string, callbacks: AICallback[]): Promise<string> {
        const result = await this.ask(prompt);
        
        callbacks.forEach(callback => {
            try {
                callback(result, null);
            } catch (error) {
                console.error('Callback error:', error);
            }
        });

        return result;
    }

    private escapeMarkdown(text: string) {
        // return text.replace(/([\\`*_{}\[$()#+\-.!])/g, '\\\$1');
        // return text
       return telegramMarkdownEscape(text)
    }

    /**
     * Example 7: Function demonstrating MultiCallbackFunction type
     */
    executeMultiCallback: MultiCallbackFunction = (
        data, 
        onSuccess, 
        onError, 
        onProgress
    ) => {
        try {
            if (onProgress) {
                onProgress(0);
            }

            // Simulate async operation
            setTimeout(() => {
                if (onProgress) {
                    onProgress(50);
                }

                // Process the data
                const result = `Processed: ${JSON.stringify(data)}`;
                
                if (onProgress) {
                    onProgress(100);
                }

                onSuccess(result);
            }, 1000);
        } catch (error) {
            onError(error as Error);
        }
    };
}
