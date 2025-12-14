export enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3,
}

export interface LogEntry {
    timestamp: string;
    level: LogLevel;
    message: string;
    metadata?: Record<string, any>;
}

export interface LoggerConfig {
    level: LogLevel;
    enableColors: boolean;
    enableTimestamp: boolean;
    enableMetadata: boolean;
}

export class Logger {
    private config: LoggerConfig;
    private serviceName?: string;

    constructor(config: Partial<LoggerConfig> = {}, serviceName?: string) {
        this.config = {
            level: LogLevel.INFO,
            enableColors: true,
            enableTimestamp: true,
            enableMetadata: true,
            ...config,
        };
        this.serviceName = serviceName;
    }

    debug(message: string, metadata?: Record<string, any>): void {
        this.log(LogLevel.DEBUG, message, metadata);
    }

    info(message: string, metadata?: Record<string, any>): void {
        this.log(LogLevel.INFO, message, metadata);
    }

    warn(message: string, metadata?: Record<string, any>): void {
        this.log(LogLevel.WARN, message, metadata);
    }

    error(message: string, error?: string, metadata?: Record<string, any>): void {
        if (error) {
            if (!metadata) {
                metadata = {}
            }

            metadata['error'] = error;
        }

        this.log(LogLevel.ERROR, message, metadata);
    }

    setLevel(level: LogLevel): void {
        this.config.level = level;
    }

    getConfig(): LoggerConfig {
        return {...this.config};
    }

    private formatMessage(entry: LogEntry): string {
        const parts: string[] = [];

        if (this.config.enableTimestamp) {
            parts.push(`[${entry.timestamp}]`);
        }

        const levelStr = LogLevel[entry.level].padEnd(5);
        const coloredLevelStr = this.colorizeLevel(levelStr, entry.level);
        parts.push(coloredLevelStr);

        if (this.serviceName) {
            parts.push(`[${this.serviceName}]`);
        }

        parts.push(entry.message);

        if (this.config.enableMetadata && entry.metadata) {
            parts.push(JSON.stringify(entry.metadata, null, 2));
        }

        return parts.join(' ');
    }

    private colorizeLevel(level: string, logLevel: LogLevel): string {
        if (!this.config.enableColors) {
            return level;
        }

        const colors = {
            [LogLevel.DEBUG]: '\x1b[36m', // Cyan
            [LogLevel.INFO]: '\x1b[32m',  // Green
            [LogLevel.WARN]: '\x1b[33m',  // Yellow
            [LogLevel.ERROR]: '\x1b[31m', // Red
        };

        const reset = '\x1b[0m';
        return `${colors[logLevel]}${level}${reset}`;
    }

    private log(level: LogLevel, message: string, metadata?: Record<string, any>): void {
        if (level < this.config.level) {
            return;
        }

        const entry: LogEntry = {
            timestamp: new Date().toISOString(),
            level,
            message,
            metadata,
        };

        const formattedMessage = this.formatMessage(entry);

        // Write to appropriate stream
        if (level >= LogLevel.ERROR) {
            console.error(formattedMessage);
        } else {
            console.log(formattedMessage);
        }
    }
}

// Global logger instance
let globalLogger: Logger;

export function createGlobalLogger(config?: Partial<LoggerConfig>, serviceName?: string): Logger {
    globalLogger = new Logger(config, serviceName);
    return globalLogger;
}

export function getGlobalLogger(): Logger {
    if (!globalLogger) {
        // Create default logger if none exists
        globalLogger = new Logger({}, 'teleboy');
    }
    return globalLogger;
}

export function setGlobalLogger(logger: Logger): void {
    globalLogger = logger;
}

// Convenience functions for global logger
export const log = {
    debug: (message: string, metadata?: Record<string, any>) =>
        getGlobalLogger().debug(message, metadata),
    info: (message: string, metadata?: Record<string, any>) =>
        getGlobalLogger().info(message, metadata),
    warn: (message: string, metadata?: Record<string, any>) =>
        getGlobalLogger().warn(message, metadata),
    error: (message: string, error?: string, metadata?: Record<string, any>) =>
        getGlobalLogger().error(message, error, metadata),
    setLevel: (level: LogLevel) =>
        getGlobalLogger().setLevel(level),
};

// Add logger to global scope
declare global {
    var logger: Logger;
}

export function initializeGlobalLogger(config?: Partial<LoggerConfig>, serviceName?: string): void {
    const logger = createGlobalLogger(config, serviceName);
    global.logger = logger;
}
