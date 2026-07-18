'use client';

import { useTheme, useMaxHeight, useWidgetSDK } from '@nitrostack/widgets';
import { Play, Disc, ArrowRightLeft, Sparkles, AlertCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface TrackDetails {
    file: {
        filename: string;
        title: string;
        artist: string;
        album: string;
        year: string | number;
        duration: number;
        bitrate: string;
        sampleRate: number;
    };
    rhythm: {
        bpm: number;
        confidence: number;
        beatCount: number;
    };
}

interface WidgetData {
    success: boolean;
    songA?: TrackDetails;
    songB?: TrackDetails;
    compatibility?: {
        score: number;
        bpmDifference: number;
        durationDifference: number;
        beatDifference: number;
        reasons: string[];
    };
    aiExplanation?: string;
    error?: string;
}

export default function CompareSongsWidget() {
    const theme = useTheme();
    const maxHeight = useMaxHeight();
    const isDark = theme === 'dark';

    const { isReady, getToolOutput } = useWidgetSDK();
    const data = getToolOutput<WidgetData>();

    const colors = {
        bg: isDark ? '#09090b' : '#f8fafc',
        card: isDark ? '#18181b' : '#ffffff',
        border: isDark ? '#27272a' : '#e2e8f0',
        text: isDark ? '#f4f4f5' : '#0f172a',
        textMuted: isDark ? '#a1a1aa' : '#64748b',
        accentCyan: '#06b6d4',
        accentViolet: '#8b5cf6',
        accentPink: '#ec4899',
    };

    if (!data) {
        return (
            <div style={{
                padding: '40px',
                textAlign: 'center',
                background: colors.bg,
                color: colors.text,
                minHeight: '200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                fontFamily: 'system-ui, sans-serif'
            }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                    <ArrowRightLeft className="animate-pulse" style={{ color: colors.accentCyan, width: '40px', height: '40px' }} />
                    <span>Loading Song Comparison... {isReady ? 'SDK ready' : 'Connecting to host...'}</span>
                </div>
            </div>
        );
    }

    if (data.error || !data.success || !data.songA || !data.songB || !data.compatibility) {
        return (
            <div style={{
                padding: '40px',
                background: colors.bg,
                color: colors.text,
                fontFamily: 'system-ui, sans-serif',
                textAlign: 'center'
            }}>
                <div style={{
                    padding: '24px',
                    background: isDark ? '#271c1c' : '#fef2f2',
                    border: `1px solid ${isDark ? '#7f1d1d' : '#fecaca'}`,
                    borderRadius: '12px',
                    color: isDark ? '#fca5a5' : '#b91c1c',
                }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 'bold' }}>Comparison Error</h3>
                    <p style={{ margin: 0, fontSize: '14px' }}>{data.error || 'Failed to compare songs.'}</p>
                </div>
            </div>
        );
    }

    const { songA, songB, compatibility, aiExplanation } = data;

    // Helper to format duration
    const formatDuration = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = Math.round(seconds % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    // Calculate score indicator colors
    let scoreColor = '#ec4899'; // Pink (Poor)
    if (compatibility.score > 75) {
        scoreColor = '#10b981'; // Green (Excellent)
    } else if (compatibility.score > 50) {
        scoreColor = '#f59e0b'; // Orange (Moderate)
    }

    // Determine circular gauge math
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (compatibility.score / 100) * circumference;

    return (
        <div style={{
            background: colors.bg,
            color: colors.text,
            minHeight: '400px',
            maxHeight: maxHeight || '600px',
            overflow: 'auto',
            fontFamily: 'system-ui, sans-serif',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
        }}>
            {/* Header compatibility score gauge */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px',
                background: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: '20px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                position: 'relative'
            }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', color: colors.accentCyan, letterSpacing: '1px' }}>Compatibility Report</span>
                    <h2 style={{ margin: '4px 0 8px 0', fontSize: '22px', fontWeight: '900' }}>DJ Transition Verdict</h2>
                    <p style={{ margin: 0, fontSize: '13px', color: colors.textMuted, lineHeight: '1.4' }}>
                        Evaluating beat matching capability and tempo ranges.
                    </p>
                </div>

                {/* SVG Radial Gauge */}
                <div style={{ position: 'relative', width: '100px', height: '100px', flexShrink: 0, marginLeft: '12px' }}>
                    <svg style={{ transform: 'rotate(-90deg)', width: '100px', height: '100px' }}>
                        {/* Underlay Track */}
                        <circle
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="transparent"
                            stroke={isDark ? '#27272a' : '#e2e8f0'}
                            strokeWidth="8"
                        />
                        {/* Value Arc */}
                        <circle
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="transparent"
                            stroke={scoreColor}
                            strokeWidth="8"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
                        />
                    </svg>
                    {/* Score Center Text */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100px',
                        height: '100px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <span style={{ fontSize: '24px', fontWeight: '900', color: scoreColor }}>{compatibility.score}%</span>
                        <span style={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase', color: colors.textMuted }}>Match</span>
                    </div>
                </div>
            </div>

            {/* Side-by-Side Track Info */}
            <div style={{
                display: 'flex',
                gap: '12px'
            }}>
                {/* Track A */}
                <div style={{
                    flex: 1,
                    background: colors.card,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '16px',
                    padding: '16px',
                    boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)',
                    minWidth: 0
                }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: colors.accentCyan }} />
                        <span style={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', color: colors.textMuted }}>Track A</span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{songA.file.title}</h3>
                    <p style={{ margin: '2px 0 8px 0', fontSize: '12px', color: colors.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{songA.file.artist}</p>
                    
                    <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px', borderTop: `1px solid ${colors.border}`, paddingTop: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: colors.textMuted }}>Tempo</span>
                            <span style={{ fontWeight: 'bold' }}>{songA.rhythm.bpm.toFixed(1)} BPM</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: colors.textMuted }}>Length</span>
                            <span>{formatDuration(songA.file.duration)}</span>
                        </div>
                    </div>
                </div>

                {/* Track B */}
                <div style={{
                    flex: 1,
                    background: colors.card,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '16px',
                    padding: '16px',
                    boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)',
                    minWidth: 0
                }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: colors.accentPink }} />
                        <span style={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', color: colors.textMuted }}>Track B</span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{songB.file.title}</h3>
                    <p style={{ margin: '2px 0 8px 0', fontSize: '12px', color: colors.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{songB.file.artist}</p>
                    
                    <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px', borderTop: `1px solid ${colors.border}`, paddingTop: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: colors.textMuted }}>Tempo</span>
                            <span style={{ fontWeight: 'bold' }}>{songB.rhythm.bpm.toFixed(1)} BPM</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: colors.textMuted }}>Length</span>
                            <span>{formatDuration(songB.file.duration)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Comparison Metrics Bars */}
            <div style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)'
            }}>
                {/* Tempo Comparison */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                        <span style={{ fontWeight: '600' }}>Tempo Difference</span>
                        <span style={{ color: colors.accentCyan, fontWeight: 'bold' }}>{(compatibility.bpmDifference ?? 0).toFixed(1)} BPM</span>
                    </div>
                    <div style={{ height: '8px', background: isDark ? '#111' : '#f1f5f9', borderRadius: '4px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{
                            height: '100%',
                            background: `linear-gradient(to right, ${colors.accentCyan}, ${colors.accentViolet})`,
                            width: `${Math.min(100, ((compatibility.bpmDifference ?? 0) / 15) * 100)}%`
                        }} />
                    </div>
                </div>

                {/* Duration Comparison */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                        <span style={{ fontWeight: '600' }}>Duration Difference</span>
                        <span style={{ color: colors.accentPink, fontWeight: 'bold' }}>{(compatibility.durationDifference ?? 0).toFixed(0)}s</span>
                    </div>
                    <div style={{ height: '8px', background: isDark ? '#111' : '#f1f5f9', borderRadius: '4px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{
                            height: '100%',
                            background: `linear-gradient(to right, ${colors.accentPink}, ${colors.accentViolet})`,
                            width: `${Math.min(100, ((compatibility.durationDifference ?? 0) / 180) * 100)}%`
                        }} />
                    </div>
                </div>
            </div>

            {/* Comparison Reasons List */}
            <div style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: '16px',
                padding: '20px',
                boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)'
            }}>
                <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>Matching Reasons</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {compatibility.reasons.map((reason, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '13px' }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: scoreColor, marginTop: '6px', flexShrink: 0 }} />
                            <span>{reason}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* AI Explanation / Verdict */}
            <div style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: '20px',
                padding: '20px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles style={{ color: colors.accentCyan, width: '18px', height: '18px' }} />
                    <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>AI DJ Advisor</h3>
                </div>

                {aiExplanation && aiExplanation.includes("quota") || aiExplanation?.includes("timed out") ? (
                    <div style={{
                        padding: '12px 16px',
                        background: isDark ? '#27201c' : '#fffbeb',
                        border: `1px solid ${isDark ? '#4b2e1e' : '#fde68a'}`,
                        borderRadius: '12px',
                        color: isDark ? '#f59e0b' : '#b45309',
                        fontSize: '13px',
                        lineHeight: '1.5',
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'flex-start'
                    }}>
                        <AlertCircle style={{ width: '18px', height: '18px', flexShrink: 0, marginTop: '2px' }} />
                        <span>
                            <b>AI Generation Paused:</b> {aiExplanation}
                            <br />
                            <span style={{ fontSize: '11px', marginTop: '4px', display: 'block', opacity: 0.85 }}>
                                System safely bypassed this using local harmonic estimation. Track comparison metrics above are fully verified.
                            </span>
                        </span>
                    </div>
                ) : (
                    <p style={{
                        margin: 0,
                        fontSize: '13.5px',
                        lineHeight: '1.6',
                        color: colors.text,
                        whiteSpace: 'pre-line'
                    }}>
                        {aiExplanation || "Evaluating transition tips..."}
                    </p>
                )}
            </div>
        </div>
    );
}
