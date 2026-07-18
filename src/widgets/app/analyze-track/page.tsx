'use client';

import { useTheme, useMaxHeight, useWidgetSDK } from '@nitrostack/widgets';
import { Music, Disc, Activity, Clock, Layers, Award } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface WidgetData {
    success: boolean;
    analysis?: {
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
    };
    error?: string;
}

export default function TrackAnalysisWidget() {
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
                    <Disc className="animate-spin" style={{ color: colors.accentCyan, width: '40px', height: '40px' }} />
                    <span>Loading Track Analysis... {isReady ? 'SDK ready' : 'Connecting to host...'}</span>
                </div>
            </div>
        );
    }

    if (data.error || !data.success || !data.analysis) {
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
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 'bold' }}>Analysis Error</h3>
                    <p style={{ margin: 0, fontSize: '14px' }}>{data.error || 'Failed to parse track details.'}</p>
                </div>
            </div>
        );
    }

    const { file, rhythm } = data.analysis;

    // Calculate minutes and seconds
    const minutes = Math.floor(file.duration / 60);
    const seconds = Math.round(file.duration % 60);
    const durationStr = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

    return (
        <div style={{
            background: colors.bg,
            color: colors.text,
            minHeight: '350px',
            maxHeight: maxHeight || '600px',
            overflow: 'auto',
            fontFamily: 'system-ui, sans-serif',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
        }}>
            {/* Header / Vinyl Deck */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                padding: '20px',
                background: `linear-gradient(135deg, ${isDark ? '#27272a' : '#f1f5f9'} 0%, ${isDark ? '#18181b' : '#ffffff'} 100%)`,
                border: `1px solid ${colors.border}`,
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Glowing Background Accent */}
                <div style={{
                    position: 'absolute',
                    top: '-50px',
                    right: '-50px',
                    width: '150px',
                    height: '150px',
                    background: `radial-gradient(circle, ${colors.accentCyan}22 0%, transparent 70%)`,
                    pointerEvents: 'none'
                }} />

                {/* Rotating Vinyl */}
                <div style={{
                    position: 'relative',
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, #3f3f46 20%, #18181b 21%, #18181b 60%, #09090b 61%, #09090b 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '4px solid #27272a',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
                    flexShrink: 0,
                    animation: 'spin 4s linear infinite'
                }}>
                    {/* Grooves */}
                    <div style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        border: '1px dashed #27272a',
                        position: 'absolute'
                    }} />
                    {/* Center Label */}
                    <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: colors.accentCyan,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: colors.bg }} />
                    </div>
                </div>

                {/* Track Title / Artist */}
                <div style={{ flex: 1, zIndex: 1, minWidth: 0 }}>
                    <span style={{
                        fontSize: '11px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        color: colors.accentCyan,
                        letterSpacing: '1.5px',
                        display: 'block',
                        marginBottom: '4px'
                    }}>Track Scanned</span>
                    <h2 style={{
                        margin: 0,
                        fontSize: '20px',
                        fontWeight: '800',
                        lineHeight: '1.2',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                    }} title={file.title}>
                        {file.title}
                    </h2>
                    <p style={{
                        margin: '4px 0 0 0',
                        fontSize: '14px',
                        color: colors.textMuted,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                    }}>
                        by {file.artist}
                    </p>
                </div>
            </div>

            {/* Quick Metrics Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '16px'
            }}>
                {/* BPM Card */}
                <div style={{
                    background: colors.card,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '16px',
                    padding: '20px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)'
                }}>
                    <Disc style={{ color: colors.accentViolet, width: '28px', height: '28px', marginBottom: '8px' }} />
                    <span style={{ fontSize: '11px', fontWeight: 'semibold', textTransform: 'uppercase', color: colors.textMuted, letterSpacing: '1px' }}>BPM</span>
                    <span style={{ fontSize: '32px', fontWeight: '900', color: colors.text, margin: '4px 0' }}>
                        {rhythm.bpm.toFixed(1)}
                    </span>
                    <span style={{
                        fontSize: '10px',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        background: rhythm.confidence > 2.0 ? '#10b98122' : '#f59e0b22',
                        color: rhythm.confidence > 2.0 ? '#10b981' : '#f59e0b',
                        fontWeight: 'bold'
                    }}>
                        Conf: {rhythm.confidence.toFixed(1)}
                    </span>
                </div>

                {/* Duration Card */}
                <div style={{
                    background: colors.card,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '16px',
                    padding: '20px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)'
                }}>
                    <Clock style={{ color: colors.accentPink, width: '28px', height: '28px', marginBottom: '8px' }} />
                    <span style={{ fontSize: '11px', fontWeight: 'semibold', textTransform: 'uppercase', color: colors.textMuted, letterSpacing: '1px' }}>Duration</span>
                    <span style={{ fontSize: '32px', fontWeight: '900', color: colors.text, margin: '4px 0' }}>
                        {durationStr}
                    </span>
                    <span style={{ fontSize: '11px', color: colors.textMuted }}>
                        {Math.round(file.duration)} seconds
                    </span>
                </div>
            </div>

            {/* Simulated Waveform Preview */}
            <div style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: '16px',
                padding: '20px',
                boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <Activity style={{ color: colors.accentCyan, width: '18px', height: '18px' }} />
                    <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>Beat Grid Density</h3>
                </div>
                {/* Wave bar graphics */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px',
                    height: '60px',
                    background: isDark ? '#111' : '#f1f5f9',
                    borderRadius: '8px',
                    padding: '0 12px'
                }}>
                    {Array.from({ length: 45 }).map((_, i) => {
                        // Generate pseudo-random bar heights representing audio waves
                        const heights = [20, 30, 45, 15, 60, 80, 40, 20, 50, 70, 90, 40, 30, 60, 20, 55, 75, 45, 30, 65, 85, 35, 10, 50, 60, 40, 20, 70, 80, 50, 30, 65, 45, 20, 40, 55, 30, 15, 60, 75, 35, 20, 45, 50, 30];
                        const h = heights[i % heights.length];
                        return (
                            <div
                                key={i}
                                style={{
                                    flex: 1,
                                    height: `${h}%`,
                                    background: i % 8 === 0 ? colors.accentCyan : `linear-gradient(to top, ${colors.accentViolet}, ${colors.accentPink})`,
                                    borderRadius: '2px',
                                    opacity: i % 8 === 0 ? 1 : 0.65
                                }}
                            />
                        );
                    })}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: colors.textMuted, marginTop: '8px' }}>
                    <span>0:00</span>
                    <span>Total Beats Detected: {rhythm.beatCount}</span>
                    <span>{durationStr}</span>
                </div>
            </div>

            {/* Technical Metadata Details */}
            <div style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                borderRadius: '16px',
                padding: '20px',
                boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.05)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <Layers style={{ color: colors.accentCyan, width: '18px', height: '18px' }} />
                    <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>Technical Attributes</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${colors.border}`, paddingBottom: '6px', fontSize: '13px' }}>
                        <span style={{ color: colors.textMuted }}>Album</span>
                        <span style={{ fontWeight: '500' }}>{file.album}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${colors.border}`, paddingBottom: '6px', fontSize: '13px' }}>
                        <span style={{ color: colors.textMuted }}>Year Released</span>
                        <span style={{ fontWeight: '500' }}>{file.year}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${colors.border}`, paddingBottom: '6px', fontSize: '13px' }}>
                        <span style={{ color: colors.textMuted }}>Audio Bitrate</span>
                        <span style={{ fontWeight: '500', color: colors.accentCyan }}>{file.bitrate}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                        <span style={{ color: colors.textMuted }}>Sample Rate</span>
                        <span style={{ fontWeight: '500' }}>{file.sampleRate} Hz</span>
                    </div>
                </div>
            </div>

            {/* CSS Animation injection */}
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .animate-spin {
                    animation: spin 1.5s linear infinite;
                }
            ` }} />
        </div>
    );
}
