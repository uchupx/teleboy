import {config, validateConfig} from './config';
import {MCPClient, mcpConfig} from './mcp/client';
import {AIService} from './services/ai';
import {TelegramBot} from './bot';
import {initializeGlobalLogger, log, LogLevel} from './log';
import {json} from "node:stream/consumers";

// Initialize global logger first
initializeGlobalLogger(config.logging, 'teleboy');

// Validate configuration
validateConfig();

// Initialize services
const aiService = new AIService();
const telegramBot = new TelegramBot();

// Initialize all bot event handlers
telegramBot.initAllEvent();

let tools = [] as Array<MCPClient>

// Main function to initialize and run the AI test
async function main() {
    const mcps = [
        {
            name: "tavily",
            command: "bunx",
            args: ["-y", "tavily-mcp@0.1.2"],
            type: "stdio",
            env: {
                "TAVILY_API_KEY": config.tavilyKey,
                "NODE_OPTIONS": "--max-old-space-size=4096"
            },
            stderr: 'pipe',
        },
        {
            name: "yahoo finance",
            command: "uvx",
            type: "stdio",
            args: [
                "yfmcp@latest"
            ]
        }
    ] as Array<mcpConfig>

    try {
        log.info("Initializing MCP client and tools...");

        for (const tool of mcps) {
            const mcpClient = new MCPClient(tool);

            const mcpClientTool = await mcpClient.initialize();
            log.info(`${tool.name} initialized`);
            aiService.addTools(mcpClientTool, tool.name);
            tools.push(mcpClient);
        }
        // await aiService.processWithTools(tools);

        // Optional: Start the Telegram bot
        telegramBot.addAI(aiService)
        telegramBot.initAllEvent()
        await telegramBot.start();
    } catch (error) {
        const err = JSON.stringify(error)
        log.error('Main error:', err);

        await closeTools()
        await telegramBot.stop();
    }
}

// Graceful shutdown
process.on('SIGINT', async () => {
    log.info('\nShutting down gracefully...');

    await closeTools()
    await telegramBot.stop();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    log.info('\nShutting down gracefully...');
    await closeTools()
    await telegramBot.stop();
    process.exit(0);
});

async function closeTools() {
    for (const tool of tools) {
        await tool.close();
    }
}

// Call the main function
log.debug("Starting application");
main();
