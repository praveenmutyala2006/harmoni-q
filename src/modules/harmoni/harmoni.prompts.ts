import { PromptDecorator as Prompt, ExecutionContext, Injectable } from '@nitrostack/core';
import { HarmoniService } from './harmoni.service.js';

@Injectable({ deps: [HarmoniService] })
export class HarmoniPrompts {
    constructor(private readonly harmoniService: HarmoniService) { }

    @Prompt({
        name: 'explain_mix',
        description: 'Create an engaging plain-English explanation for why two tracks mix well together.',
        arguments: [
            {
                name: 'songA',
                description: 'JSON metadata of the first song',
                required: true
            },
            {
                name: 'songB',
                description: 'JSON metadata of the second song',
                required: true
            },
            {
                name: 'compatibility',
                description: 'JSON compatibility details containing score and differences',
                required: true
            }
        ]
    })
    async explainMix(input: any, ctx: ExecutionContext) {
        const prompt = `You are a professional DJ.
Write a 2-3 sentence explanation of why these two tracks mix well based on their details:
Song A: ${JSON.stringify(input.songA)}
Song B: ${JSON.stringify(input.songB)}
Compatibility: ${JSON.stringify(input.compatibility)}

Keep the tone professional, friendly, and practical. Make sure it is plain text without markdown or bullets.`;

        return {
            role: 'assistant',
            content: prompt
        };
    }

    @Prompt({
        name: 'set_narrative',
        description: 'Provide a structured walkthrough narrative of a DJ set explaining transitions and energy levels.',
        arguments: [
            {
                name: 'setPlaylist',
                description: 'Array of tracks in suggested order',
                required: true
            },
            {
                name: 'transitionDetails',
                description: 'Array of consecutive transition metrics',
                required: true
            }
        ]
    })
    async setNarrative(input: any, ctx: ExecutionContext) {
        const prompt = `You are a DJ planner. Walk the listener/DJ through the flow of this set:
Playlist: ${JSON.stringify(input.setPlaylist)}
Transitions: ${JSON.stringify(input.transitionDetails)}

Explain the energy progression (from start to finish) and suggest how to execute any difficult transitions. Keep the response under 150 words. Plain text only.`;

        return {
            role: 'assistant',
            content: prompt
        };
    }
}
