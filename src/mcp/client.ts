import {experimental_createMCPClient} from "ai";
import {StdioClientTransport} from "@modelcontextprotocol/sdk/client/stdio.js";
import {StreamableHTTPClientTransport} from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import {config} from "../config";
import {IOType} from "node:child_process";

import {log} from '../log';


export type mcpConfig = {
    name: string,
    type: string,
    command: string,
    args: Array<string>,
    env?: Record<string, string>,
    stderr?: IOType,
}

export class MCPClient {
    private conf: mcpConfig;
    private client: any;

    constructor(conf: mcpConfig) {
        this.conf = conf;
    }

    async initialize(): Promise<any> {
        try {
            let conf = this.conf
            let tools = null
            log.info(`Initializing MCP client "${conf.name}" with command: ${conf.command} ${conf.args.join(' ')}`);
            switch (conf.type) {
                case "stdio":
                    tools = await this.stdioMCP()
                    break;
                case 'http':
                    tools = await this.remoteMCP()
                    break;
                default:
                    throw new Error(`Unsupported type "${conf.type}"`);

                    break;
            }


            log.info(`Successfully initialized MCP client "${conf.name}" with ${Object.keys(tools).length} tools`);
            return tools;
        } catch (error) {
            const err = JSON.stringify(error)
            log.error(`Failed to initialize MCP client "${this.conf.name}":`, err);
            log.error('Command:', this.conf.command);
            log.error('Args:', '', this.conf.args);

            throw error;
        }
    }

    private async remoteMCP(): Promise<any> {
        // const conf = this.conf
        // const transport = new StreamableHTTPClientTransport()
        throw new Error('not implemented yet')
    }

    private async stdioMCP(): Promise<any> {
        const conf = this.conf

        const transport = new StdioClientTransport({
            command: conf.command,
            args: conf.args,
            env: conf.env,
            stderr: conf.stderr,
        });

        this.client = await experimental_createMCPClient({
            transport: transport
        });

        const tools = await this.client.tools();

        return tools
    }

    /**
     * Close the MCP client connection and clean up resources
     */
    async close(): Promise<void> {
        if (this.client) {
            try {
                console.log(`Closing MCP client "${this.conf.name}"`);
                
                // Check if the client has a close method
                if (typeof this.client.close === 'function') {
                    await this.client.close();
                }
                
                // Check if the client has a transport with close method
                if (this.client.transport && typeof this.client.transport.close === 'function') {
                    await this.client.transport.close();
                }
                
                this.client = null;
                console.log(`Successfully closed MCP client "${this.conf.name}"`);
            } catch (error) {
                console.error(`Error closing MCP client "${this.conf.name}":`, error);
                throw error;
            }
        } else {
            console.log(`MCP client "${this.conf.name}" is already closed or not initialized`);
        }
    }
}