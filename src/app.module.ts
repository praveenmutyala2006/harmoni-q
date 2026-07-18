import { McpApp, Module, ConfigModule } from '@nitrostack/core';
import { HarmoniModule } from './modules/harmoni/harmoni.module.js';

/**
 * Root Application Module
 * 
 * AI DJ Set & Mashup Planner.
 * Analyzes audio and creates optimal DJ transition sets.
 */
@McpApp({
    module: AppModule,
    server: {
        name: 'harmoni-q-planner',
        version: '1.0.0'
    },
    logging: {
        level: 'info'
    }
})
@Module({
    name: 'app',
    description: 'AI DJ Set & Mashup Planner MCP Server',
    imports: [
        ConfigModule.forRoot(),
        HarmoniModule
    ],
})
export class AppModule { }
