import { Module } from '@nitrostack/core';
import { HarmoniService } from './harmoni.service.js';
import { HarmoniTools } from './harmoni.tools.js';
import { HarmoniPrompts } from './harmoni.prompts.js';
import { HarmoniResources } from './harmoni.resources.js';

@Module({
    name: 'harmoni',
    description: 'AI-powered DJ Set & Mashup Planner module',
    controllers: [HarmoniTools, HarmoniPrompts, HarmoniResources],
    providers: [HarmoniService],
})
export class HarmoniModule { }
