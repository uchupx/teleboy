# TeleBoy - Refactored Structure

This document outlines the refactored structure of the TeleBoy application.

## Project Structure

```
src/
├── config/
│   └── index.ts          # Configuration management and validation
├── types/
│   └── index.ts          # TypeScript interfaces and types
├── mcp/
│   └── client.ts         # Model Context Protocol client handling
├── services/
│   └── ai.ts             # AI service for OpenAI integration
├── bot/
│   └── index.ts          # Telegram bot functionality
├── index.ts              # Main entry point
└── README.md             # This documentation
```

## Module Responsibilities

### Config Module (`src/config/index.ts`)
- Environment variable management
- Configuration validation
- Centralized configuration interface

### Types Module (`src/types/index.ts`)
- TypeScript interface definitions
- Shared types across the application
- Bot context and tool-related types

### MCP Client (`src/mcp/client.ts`)
- Model Context Protocol client initialization
- Tool management and retrieval
- Client lifecycle management

### AI Service (`src/services/ai.ts`)
- OpenAI integration
- Text generation with reasoning
- Tool execution and result processing

### Bot Module (`src/bot/index.ts`)
- Telegram bot setup and configuration
- Command handlers
- Bot lifecycle management

### Main Entry Point (`src/index.ts`)
- Application initialization
- Service orchestration
- Graceful shutdown handling

## Benefits of Refactoring

1. **Separation of Concerns**: Each module has a single, well-defined responsibility
2. **Maintainability**: Easier to locate and modify specific functionality
3. **Testability**: Individual modules can be tested in isolation
4. **Reusability**: Modules can be reused in different contexts
5. **Scalability**: Easy to add new features without affecting existing code

## Usage

To run the application:

```bash
npm run build
npm start
```

The application will:
1. Validate configuration
2. Initialize MCP client and tools
3. Process AI requests with tools
4. (Optional) Start Telegram bot when enabled
