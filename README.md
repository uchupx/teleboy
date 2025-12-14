# TeleBoy - Telegram Bot with OpenAI & MCP Integration

A powerful Telegram bot built with Telegraf, integrated with OpenAI's API and MCP servers for web search and financial data. The bot can respond to mentions in group chats, perform web searches, get stock data, and handle direct messages using AI-powered responses.

## Features

- 🤖 **Telegram Bot Integration**: Built with Telegraf framework
- 🧠 **OpenAI Integration**: Powered by OpenAI's GPT models
- 🔍 **Web Search**: Real-time web search using Tavily MCP server
- 📈 **Stock Data**: Financial data using Yahoo Finance MCP server
- 📢 **Mention Handling**: Responds when mentioned in group chats
- 💬 **Direct Messages**: Handles private conversations
- ⚙️ **Configurable**: Easy configuration for OpenAI endpoint and model
- 🛡️ **Error Handling**: Robust error handling and graceful shutdown

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Telegram Bot Token (from [@BotFather](https://t.me/BotFather))
- OpenAI API Key (from [OpenAI Platform](https://platform.openai.com/))

## Installation

1. **Clone or setup the project:**
   ```bash
   # If you have the project files
   npm install
   ```

2. **Environment Configuration:**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   ```

3. **Edit the `.env` file with your configuration:**
   ```env
   # Telegram Bot Configuration
   TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here

   # OpenAI Configuration
   OPENAI_API_KEY=your_openai_api_key_here
   OPENAI_ENDPOINT=https://api.openai.com/v1
   OPENAI_MODEL=gpt-3.5-turbo
   ```

## Usage

### Development Mode

Run the bot in development mode with automatic TypeScript compilation:

```bash
npm run dev
```

### Production Mode

Build the TypeScript code and run the compiled JavaScript:

```bash
# Build the project
npm run build

# Start the bot
npm start
```

## Configuration Options

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `TELEGRAM_BOT_TOKEN` | Your Telegram bot token from BotFather | - | Yes |
| `OPENAI_API_KEY` | Your OpenAI API key | - | Yes |
| `OPENAI_ENDPOINT` | OpenAI API endpoint URL | `https://api.openai.com/v1` | No |
| `OPENAI_MODEL` | OpenAI model to use | `gpt-3.5-turbo` | No |
| `TAVILY_API_KEY` | Your Tavily API key for web search | - | No |

### OpenAI Model Options

You can use any of the following OpenAI models:
- `gpt-4`
- `gpt-4-turbo`
- `gpt-3.5-turbo`
- `gpt-3.5-turbo-16k`

## How to Use the Bot

### In Group Chats

1. Mention the bot using `@bot_username` followed by your message
   ```
   @teleboy What's the weather like today?
   ```

2. The bot will respond with an AI-generated answer

### In Direct Messages

1. Simply send a message to the bot
   ```
   Hello! Can you help me with something?
   ```

2. The bot will respond using OpenAI's API

### Available Commands

- `/start` - Welcome message and bot introduction
- `/help` - Help information and usage instructions
- `/search <query>` - Perform web search using Tavily MCP server
- `/stock <symbol>` - Get stock data using Yahoo Finance MCP server

### MCP Server Features

#### 🔍 Web Search with Tavily
The bot integrates with Tavily MCP server to provide real-time web search capabilities:

```bash
# Search for current information
/search latest AI news
/search what is the weather today
/search Tesla stock price today
```

**Features:**
- Real-time web search results
- Configurable number of results
- Fast and accurate responses
- Error handling for search failures

#### 📈 Stock Data with Yahoo Finance
The bot integrates with Yahoo Finance MCP server to provide financial data:

```bash
# Get stock information
/stock AAPL
/stock GOOGL
/stock TSLA
```

**Features:**
- Real-time stock data
- Support for major stock symbols
- Symbol validation
- Financial information display

## Project Structure

```
teleboy/
├── src/
│   └── index.ts          # Main bot implementation
├── dist/                 # Compiled JavaScript files (after build)
├── .env.example         # Environment configuration template
├── .env                 # Your environment configuration (create this)
├── package.json         # Project dependencies and scripts
├── tsconfig.json        # TypeScript configuration
└── README.md           # This file
```

## Features in Detail

### Mention Detection

The bot automatically detects when it's mentioned in group chats by:
- Checking for `@bot_username` in message text
- Extracting the clean message (removing the mention)
- Processing only relevant messages

### OpenAI Integration

The bot integrates with OpenAI by:
- Using configurable API endpoints and models
- Providing context-aware responses
- Handling API errors gracefully
- Showing typing indicators while processing

### MCP Server Architecture

The bot uses Model Context Protocol (MCP) servers to extend functionality:

#### MCP Server Interface
```typescript
interface MCPServer {
    name: string;
    useTool: (toolName: string, args: any) => Promise<any>;
}
```

#### Available MCP Servers
- **Tavily Server**: Provides web search capabilities
- **Yahoo Finance Server**: Provides financial data access

#### MCP Integration Features
- Modular server architecture
- Easy to add new MCP servers
- Consistent error handling
- Asynchronous operation

### Error Handling

The bot includes comprehensive error handling for:
- Missing configuration
- OpenAI API errors
- Telegram API errors
- MCP server errors
- Unexpected runtime errors

## Troubleshooting

### Common Issues

1. **Bot doesn't start:**
   - Check if `TELEGRAM_BOT_TOKEN` is correctly set in `.env`
   - Verify the bot token is valid

2. **OpenAI API errors:**
   - Check if `OPENAI_API_KEY` is correctly set
   - Verify your OpenAI API key has credits
   - Check the OpenAI service status

3. **TypeScript compilation errors:**
   - Run `npm install` to ensure all dependencies are installed
   - Check TypeScript version compatibility

### Logs

The bot provides detailed console logging for:
- Bot startup information
- Configuration details
- Error messages
- Debug information

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is private and for personal use only.

## Support

If you encounter any issues or have questions:
1. Check the troubleshooting section
2. Review the configuration
3. Check the console logs for error messages
