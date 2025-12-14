import {Telegraf} from 'telegraf';
import {BotContext} from '../types';
import {config} from '../config';
import {message} from "telegraf/filters";
import {Message} from "@telegraf/types"
import {AIService} from "../services/ai";

export class TelegramBot {
    private bot: Telegraf<BotContext>;
    private ai: AIService | null = null;

    constructor() {
        this.bot = new Telegraf<BotContext>(config.telegramBotToken);
        this.setupHandlers();
    }

    addAI(ai: AIService) {
        this.ai = ai
    }

    async start(): Promise<void> {
        try {
            await this.bot.launch()
            console.log('🤖 TeleBoy bot started successfully!');
            console.log(`📝 Bot username: @${this.bot.botInfo?.username}`);
            console.log(`🔧 OpenAI Configuration:`);
            console.log(`   - Endpoint: ${config.openai.endpoint}`);
            console.log(`   - Model: ${config.openai.model}`);

            // Enable graceful stop
            process.once('SIGINT', () => this.bot.stop('SIGINT'));
            process.once('SIGTERM', () => this.bot.stop('SIGTERM'));
        } catch (error) {
            console.error('Failed to start bot:', error);
            throw error;
        }
    }

    async stop(): Promise<void> {
        await this.bot.stop();
    }

    getBotInstance(): Telegraf<BotContext> {
        return this.bot;
    }

    initAllEvent(): void {
        this.bot.command('stock', async (ctx) => {
            if (this.ai == null) {
                ctx.reply("Sorry i can response, the AI are not implement")
                return
            }
            const message = ctx.payload;
            if (!message) {
                ctx.reply("Please re-try again, and share stock name")
                return
            }

            const role = `You are expert broker, a daily trader in Indonesian Stock marker, who take profit by short period, and like with high risk stock, and can predict stock market accurate 
             by analysing news, people trends, stock performance, geopolitics, and company performance, and give your analysis and give me result when time i should buy and sell 
             and using format 
             - Company Overview
             - Current Market Data
             - Why Consider for short term
             - My Analysis
             - Technical Analysis
             - Financial Highlights
             - Risk Management
             if has analysis convertage opinions, list their opinion
            `;

            const payload = `${role} 
            user ask for indonesian stock: ${message}
            `

            await this.ai!.ask(payload, (response, opt) => {
                if (opt) {
                    ctx.reply(response, opt);
                } else {
                    ctx.reply(response)
                }
            })

            return;
        })
        this.bot.on(message('text'), async (ctx) => {
            if (this.isBotMention(ctx)) {
                if (this.ai == null) {
                    ctx.reply("Sorry i can response, the AI are not implement")
                }

                await this.ai!.ask(this.getMessage(ctx), (response, opt) => {
                    if (opt) {
                        ctx.reply(response, opt);
                    } else {
                        ctx.reply(response)
                    }
                })
                return;
            }

            if (this.isGroupChat(ctx) && this.isReplyToBot(ctx)) {
                this.handleReplyToBot(ctx);
                return;
            }
        });

        // @ts-ignore
        this.bot.on('reply_to_message', (ctx) => {
            if (this.isReplyToBot(ctx)) {
                console.log(`🔔 Bot reply detected from ${ctx.from?.first_name} (${ctx.from?.username})`);
            }
        });

    }

    private setupHandlers(): void {
        this.bot.start((ctx) => {
            ctx.reply('Welcome to TeleBoy! I can help you with AI-powered search and information.');
        });

        this.bot.help((ctx) => {
            ctx.reply('Available commands:\n/start - Start the bot\n/help - Show this help message');
        });

    }

    private isBotMention(ctx: BotContext): boolean {
        if (!ctx.message || !('text' in ctx.message)) return false;

        const messageText = ctx.message.text;
        const botUsername = ctx.botInfo?.username;

        if (!botUsername) return false;

        return messageText.includes(`@${botUsername}`);
    }

    private isReplyToBot(ctx: BotContext): boolean {
        if (!ctx.message || !('reply_to_message' in ctx.message)) return false;

        const replyToMessage = ctx.message.reply_to_message;
        if (!replyToMessage || !('from' in replyToMessage)) return false;

        const botId = ctx.botInfo?.id;
        if (!botId) return false;

        return replyToMessage.from!.id === botId;
    }

    private isGroupChat(ctx: BotContext): boolean {
        return ctx.chat?.type === 'group' || ctx.chat?.type === 'supergroup';
    }

    private async handleReplyToBot(ctx: BotContext): Promise<void> {
        const userName = ctx.from?.first_name || ctx.from?.username || 'Someone';
        const messageText = ctx.text || '';
        const replyMessage = ctx.message as Message.CommonMessage
        const msg = replyMessage.reply_to_message as Message.TextMessage


        const message = `latest conversation: ${msg?.text}
        ${userName} ask ${messageText}`;

        await this.ai!.ask(message, (response, opt) => {
            if (opt) {
                ctx.reply(response, opt);
            } else {
                ctx.reply(response)
            }

        });
    }

    private getMessage(ctx: BotContext): string {
        return ctx.text || ''
    }

}
