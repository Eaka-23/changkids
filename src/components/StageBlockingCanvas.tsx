import React from 'react';
import type { ShowCue } from '../types/changkid';

interface StageBlockingCanvasProps {
  cue: ShowCue | null;
  venueType: string;
}

export const StageBlockingCanvas: React.FC<StageBlockingCanvasProps> = ({ cue, venueType }) => {
  const zone = cue?.lightingZone ?? 'center';
  const points = cue?.stageFormation ?? [];

  return (
    <div className="bg-[#111111] text-white border border-[#333333] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#333333] text-xs">
        <span className="font-mono tracking-wider text-white">
          {cue ? `${cue.cueNumber} · ${cue.timecode}` : 'STAGE BLOCKING VIEW'}
        </span>
        <span className="text-[#AAAAAA] truncate max-w-[220px] font-mono">
          {venueType} · LIGHT: {zone.toUpperCase()}
        </span>
      </div>

      <div className="p-4">
        <svg
          viewBox="0 0 400 240"
          className="w-full h-auto block bg-[#191919] border border-[#333333]"
          role="img"
          aria-label="แผนผังการจัดวางนักแสดงบนเวที 2 มิติ"
        >
          <defs>
            <radialGradient id="eakaLightCenter" cx="50%" cy="50%" r="45%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.30)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
            </radialGradient>
            <linearGradient id="eakaLightSilhouette" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.36)" />
              <stop offset="70%" stopColor="rgba(255, 255, 255, 0.05)" />
              <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
            </linearGradient>
            <linearGradient id="eakaLightWash" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(230, 0, 18, 0.25)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0.12)" />
            </linearGradient>
          </defs>

          {[80, 160, 240, 320].map((x) => (
            <line key={`gx-${x}`} x1={x} y1={20} x2={x} y2={205} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          ))}
          {[65, 112, 160].map((y) => (
            <line key={`gy-${y}`} x1={24} y1={y} x2={376} y2={y} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          ))}

          <rect x={24} y={20} width={352} height={185} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />

          {zone === 'center' && <circle cx={200} cy={112} r={85} fill="url(#eakaLightCenter)" />}
          {zone === 'wash' && <rect x={24} y={20} width={352} height={185} fill="url(#eakaLightWash)" />}
          {zone === 'silhouette' && <rect x={24} y={20} width={352} height={155} fill="url(#eakaLightSilhouette)" />}
          {zone === 'split' && (
            <>
              <circle cx={115} cy={112} r={62} fill="url(#eakaLightCenter)" />
              <circle cx={285} cy={112} r={62} fill="url(#eakaLightCenter)" />
            </>
          )}

          <text x={200} y={14} textAnchor="middle" fill="#808080" fontSize="8.5" fontFamily="monospace">
            UPSTAGE (หลังเวที)
          </text>
          <text x={200} y={226} textAnchor="middle" fill="#AAAAAA" fontSize="8.5" fontFamily="monospace">
            DOWNSTAGE / AUDIENCE (ด้านหน้าผู้ชม)
          </text>
          <text x={32} y={115} textAnchor="start" fill="#666666" fontSize="8" fontFamily="monospace">
            SR
          </text>
          <text x={368} y={115} textAnchor="end" fill="#666666" fontSize="8" fontFamily="monospace">
            SL
          </text>

          {points.map((pt, idx) => {
            const cx = 24 + (Math.min(Math.max(pt.x, 5), 95) / 100) * 352;
            const cy = 20 + (Math.min(Math.max(pt.y, 8), 92) / 100) * 185;
            return (
              <g key={`${pt.label}-${idx}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={11}
                  fill="#E60012"
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
                <text
                  x={cx}
                  y={cy + 3.5}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {pt.label.slice(0, 3)}
                </text>
              </g>
            );
          })}

          {points.length === 0 && (
            <text x={200} y={116} textAnchor="middle" fill="#808080" fontSize="11">
              เลือกคิวหรือกด Generate Show Design เพื่อดูผัง Blocking
            </text>
          )}
        </svg>
      </div>
    </div>
  );
};
