import * as dotenv from "dotenv";
import { LogLevel, log } from "../log";

dotenv.config({override: true, debug: true});

export interface BotConfig {
    telegramBotToken: string;
    openai: {
        apiKey: string;
        endpoint: string;
        model: string;
    };
    braveApiKey: string;
    tavilyKey: string;
    logging: {
        level: LogLevel;
        enableColors: boolean;
        enableTimestamp: boolean;
        enableMetadata: boolean;
    };
}

export const config: BotConfig = {
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
    openai: {
        apiKey: process.env.OPENAI_API_KEY || '',
        endpoint: process.env.OPENAI_ENDPOINT || 'https://api.openai.com/v1',
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
    },
    braveApiKey: process.env.BRAVE_API_KEY || '',
    tavilyKey: process.env.TAVILY_API_KEY || '',
    logging: {
        level: process.env.LOG_LEVEL ? process.env.LOG_LEVEL as unknown as LogLevel  : LogLevel.INFO,
        enableColors: process.env.LOG_ENABLE_COLORS !== 'false',
        enableTimestamp: process.env.LOG_ENABLE_TIMESTAMP !== 'false',
        enableMetadata: process.env.LOG_ENABLE_METADATA !== 'false',
    },
};

export function validateConfig(): void {
    if (!config.telegramBotToken) {
        log.error('TELEGRAM_BOT_TOKEN is required');
        process.exit(1);
    }

    if (!config.openai.apiKey) {
        log.error('OPENAI_API_KEY is required');
        process.exit(1);
    }
}
