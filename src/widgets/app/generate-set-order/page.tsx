'use client';

import { useTheme, useMaxHeight, useWidgetSDK } from '@nitrostack/widgets';
import { Sparkles, BarChart2, ListMusic, ArrowRight, AlertCircle, Info } from 'lucide-react';
import { useState } from 'react';

export const dynamic = 'force-dynamic';

interface PlaylistItem {
    title: string;
    artist: string;
    bpm: number;
    duration: number;
    filePath: string;
}

interface TransitionItem {
    score: number;
    bpmDifference: number;
    reasons: string[];
}

interface WidgetData {
    success: boolean;
    playlist?: PlaylistItem[];
    transitions?: TransitionItem[];
    setNarrative?: string;
    error?: string;
}

export default function SetTimelineWidget() {
    const theme = useTheme();
    const maxHeight = useMaxHeight();
    const isDark = theme === 'dark';

    const { isReady, getToolOutput } = useWidgetSDK();
    const data = getToolOutput<WidgetData>();

    const [activeTab, setActiveTab] = useState<'timeline' | 'narrative'>('timeline');

    const colors = {
        bg: isDark ? '#09090b' : '#f8fafc',
        card: isDark ? '#18181b' : '#ffffff',
        border: isDark ? '#27272a' : '#e2e8f0',
        text: isDark ? '#f4f4f5' : '#0f172a',
        textMuted: isDark ? '#a1a1aa' : '#64748b',
        accentCyan: '#06b6d4',
        accentViolet: '#8b5cf6',
        accentPink: '#ec4899',
        success: '#10b981',
        warning: '#f59e0b'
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
                    <ListMusic className="animate-pulse" style={{ color: colors.accentCyan, width: '40px', height: '40px' }} />
                    <span>Loading DJ Set Playlist... {isReady ? 'SDK ready' : 'Connecting to host...'}</span>
                </div>
            </div>
        );
    }

    if (data.error || !data.success || !data.playlist || !data.transitions) {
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
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 'bold' }}>Playlist Error</h3>
                    <p style={{ margin: 0, fontSize: '14px' }}>{data.error || 'Failed to generate playlist set order.'}</p>
                </div>
            </div>
        );
    }

    const { playlist, transitions, setNarrative } = data;

    // Calculate maximum and minimum BPM for the energy curve bounds
    const bpms = playlist.map(t => t.bpm);
    const maxBpm = Math.max(...bpms);
    const minBpm = Math.min(...bpms);
    const bpmRange = maxBpm - minBpm || 10;

    return (
        <div style={{
            background: colors.bg,
            color: colors.text,
            minHeight: '450px',
            maxHeight: maxHeight || '600px',
            overflow: 'auto',
            fontFamily: 'system-ui, sans-serif',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
        }}>
            {/* Header / Tabs */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: `1px solid ${colors.border}`,
                paddingBottom: '12px'
            }}>
                <div>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', color: colors.accentCyan, letterSpacing: '1px' }}>DJ Set Planner</span>
                    <h2 style={{ margin: '2px 0 0 0', fontSize: '20px', fontWeight: '900' }}>Optimal Set Order</h2>
                </div>

                {/* Tab Controls */}
                <div style={{
                    display: 'flex',
                    background: isDark ? '#18181b' : '#e2e8f0',
                    padding: '2px',
                    borderRadius: '8px'
                }}>
                    <button
                        onClick={() => setActiveTab('timeline')}
                        style={{
                            padding: '6px 12px',
                            background: activeTab === 'timeline' ? colors.bg : 'transparent',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: activeTab === 'timeline' ? 'bold' : 'normal',
                            color: colors.text,
                            transition: 'all 0.2s'
                        }}
                    >
                        Timeline
                    </button>
                    <button
                        onClick={() => setActiveTab('narrative')}
                        style={{
                            padding: '6px 12px',
                            background: activeTab === 'narrative' ? colors.bg : 'transparent',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: activeTab === 'narrative' ? 'bold' : 'normal',
                            color: colors.text,
                            transition: 'all 0.2s'
                        }}
                    >
                        AI Narrative
                    </button>
                </div>
            </div>

            {activeTab === 'timeline' ? (
                <>
                    {/* BPM Progression Graph / Energy Curve */}
                    <div style={{
                        background: colors.card,
                        border: `1px solid ${colors.border}`,
                        borderRadius: '16px',
                        padding: '20px',
                        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                            <BarChart2 style={{ color: colors.accentCyan, width: '18px', height: '18px' }} />
                            <h3 style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1.0px' }}>BPM Energy Curve</h3>
                        </div>

                        {/* Custom SVG Line Graph */}
                        <div style={{ position: 'relative', height: '80px', width: '100%' }}>
                            <svg style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                                {/* Draw line connecting points */}
                                <path
                                    d={playlist.map((t, idx) => {
                                        const xPercent = (idx / (playlist.length - 1)) * 100;
                                        // Map BPM to Y coordinate (inverted so higher BPM is higher up)
                                        const yPercent = 90 - ((t.bpm - minBpm) / bpmRange) * 80;
                                        return `${idx === 0 ? 'M' : 'L'} ${xPercent}% ${yPercent}%`;
                                    }).join(' ')}
                                    fill="transparent"
                                    stroke={`url(#graphGradient)`}
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                />

                                {/* Glowing Gradient Definition */}
                                <defs>
                                    <linearGradient id="graphGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor={colors.accentCyan} />
                                        <stop offset="50%" stopColor={colors.accentViolet} />
                                        <stop offset="100%" stopColor={colors.accentPink} />
                                    </linearGradient>
                                </defs>

                                {/* Draw dots for each song */}
                                {playlist.map((t, idx) => {
                                    const xPercent = (idx / (playlist.length - 1)) * 100;
                                    const yPercent = 90 - ((t.bpm - minBpm) / bpmRange) * 80;
                                    return (
                                        <g key={idx}>
                                            <circle
                                                cx={`${xPercent}%`}
                                                cy={`${yPercent}%`}
                                                r="6"
                                                fill={colors.card}
                                                stroke={colors.accentViolet}
                                                strokeWidth="3"
                                            />
                                            {/* Text labels for BPM */}
                                            <text
                                                x={`${xPercent}%`}
                                                y={`${yPercent}%`}
                                                dy="-12"
                                                textAnchor="middle"
                                                style={{ fontSize: '10px', fontWeight: 'bold', fill: colors.text }}
                                            >
                                                {t.bpm.toFixed(0)}
                                            </text>
                                        </g>
                                    );
                                })}
                            </svg>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: colors.textMuted, marginTop: '8px' }}>
                            <span>Start ({playlist[0].bpm.toFixed(0)} BPM)</span>
                            <span>Tempo Ramp Progression</span>
                            <span>End ({playlist[playlist.length-1].bpm.toFixed(0)} BPM)</span>
                        </div>
                    </div>

                    {/* Vertical Set Timeline List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {playlist.map((track, idx) => {
                            const minutes = Math.floor(track.duration / 60);
                            const seconds = Math.round(track.duration % 60);
                            const durationStr = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

                            const transition = transitions[idx];

                            return (
                                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {/* Song Card */}
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        background: colors.card,
                                        border: `1px solid ${colors.border}`,
                                        borderRadius: '12px',
                                        padding: '12px 16px',
                                        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}>
                                        {/* Colored Left Boundary Indicator */}
                                        <div style={{
                                            position: 'absolute',
                                            left: 0,
                                            top: 0,
                                            bottom: 0,
                                            width: '4px',
                                            background: `linear-gradient(to bottom, ${colors.accentCyan}, ${colors.accentViolet})`
                                        }} />

                                        {/* Order Number */}
                                        <div style={{
                                            width: '24px',
                                            height: '24px',
                                            borderRadius: '50%',
                                            background: isDark ? '#27272a' : '#f1f5f9',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '11px',
                                            fontWeight: 'bold',
                                            flexShrink: 0
                                        }}>
                                            {idx + 1}
                                        </div>

                                        {/* Song Info */}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {track.title}
                                            </h4>
                                            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: colors.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {track.artist}
                                            </p>
                                        </div>

                                        {/* BPM / Duration */}
                                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                            <span style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: colors.accentCyan }}>{track.bpm.toFixed(1)} BPM</span>
                                            <span style={{ fontSize: '11px', color: colors.textMuted }}>{durationStr}</span>
                                        </div>
                                    </div>

                                    {/* Transition Connector (drawn between cards) */}
                                    {transition && (
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            padding: '4px 0 4px 44px',
                                            position: 'relative'
                                        }}>
                                            {/* Dotted Vertical Connector Line */}
                                            <div style={{
                                                position: 'absolute',
                                                left: '28px',
                                                top: '-8px',
                                                bottom: '-8px',
                                                width: '2px',
                                                borderLeft: `2px dashed ${colors.border}`
                                            }} />

                                            {/* Transition Info Badge */}
                                            <div style={{
                                                fontSize: '11px',
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                background: isDark ? '#1a1a1a' : '#f1f5f9',
                                                border: `1px solid ${colors.border}`,
                                                color: colors.textMuted,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px'
                                            }}>
                                                <span>Transition:</span>
                                                <span style={{
                                                    fontWeight: 'bold',
                                                    color: transition.score > 75 ? colors.success : transition.score > 50 ? colors.warning : colors.accentPink
                                                }}>
                                                    {transition.score}% Match
                                                </span>
                                                <span>•</span>
                                                <span style={{ fontWeight: '500' }}>
                                                    {transition.bpmDifference > 0 ? `+${transition.bpmDifference.toFixed(1)}` : '0'} BPM
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </>
            ) : (
                /* AI Narrative Tab */
                <div style={{
                    background: colors.card,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '20px',
                    padding: '24px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Sparkles style={{ color: colors.accentCyan, width: '18px', height: '18px' }} />
                        <h3 style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>AI Set Director</h3>
                    </div>

                    {setNarrative && setNarrative.includes("quota") || setNarrative?.includes("timed out") ? (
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
                                <b>AI Generation Paused:</b> {setNarrative}
                                <br />
                                <span style={{ fontSize: '11px', marginTop: '4px', display: 'block', opacity: 0.85 }}>
                                    The playlist has been fully sorted according to local greedy Camelot key matching heuristics. Feel free to follow the timeline sequence on the left!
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
                            {setNarrative || "Analyzing set transitions and walkthrough..."}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
