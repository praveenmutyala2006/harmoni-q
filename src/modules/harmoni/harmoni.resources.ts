import { ResourceDecorator as Resource, ExecutionContext, Injectable } from '@nitrostack/core';

@Injectable()
export class HarmoniResources {
    @Resource({
        uri: 'harmoni://dj-handbook',
        name: 'DJ Harmonic Mixing Handbook',
        description: 'Guide on how to mix tracks based on BPM and Camelot keys.',
        mimeType: 'text/markdown'
    })
    async getDjHandbook(ctx: ExecutionContext) {
        return `# DJ Harmonic Mixing Handbook

## BPM Compatibility
- Tracks can be easily mixed if their BPM is within **±6%** of each other.
- For differences of 2-5 BPM, the DJ should slowly pitch-bend or sync the tempo.
- For differences of >5 BPM, consider transition techniques like "echo out", "beat grids sync", or a sudden drop on the first beat of a bar.

## Camelot Wheel Basics
- The Camelot Wheel maps keys to 1-12 followed by "A" (minor) or "B" (major).
- **Same Key**: (e.g., 8A → 8A) Perfect harmonic match.
- **Relative Major/Minor**: (e.g., 8A → 8B) Matches well, changes the mood from minor (sad/serious) to major (happy/bright).
- **Adjacent Keys**: (e.g., 8A → 9A or 8A → 7A) Moves step-wise in energy, very smooth transition.
`;
    }

    @Resource({
        uri: 'harmoni://genre-bpm-standards',
        name: 'Standard BPMs by Genre',
        description: 'Typical tempo ranges (BPM) for popular electronic music genres.',
        mimeType: 'application/json'
    })
    async getGenreBpmStandards(ctx: ExecutionContext) {
        return {
            genres: [
                { name: 'Hip Hop / Rap', bpmRange: '80 - 110' },
                { name: 'House', bpmRange: '120 - 128' },
                { name: 'Techno', bpmRange: '125 - 135' },
                { name: 'Trance', bpmRange: '130 - 140' },
                { name: 'Dubstep', bpmRange: '140' },
                { name: 'Drum and Bass (DnB)', bpmRange: '170 - 178' }
            ],
            tip: 'Always analyze the actual track since contemporary tracks frequently cross genre boundaries or employ half-time / double-time rhythms.'
        };
    }
}
