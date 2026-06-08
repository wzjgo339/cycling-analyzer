import { useState, useRef, useEffect, useCallback } from 'react';
import { Button, Slider, Space, Typography, Select } from 'antd';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { TrackPoint } from '../types/ride';

const { Text } = Typography;

interface RideReplayProps {
  map: any;
  points: TrackPoint[];
}

export default function RideReplay({ map, points }: RideReplayProps) {
  const [playing, setPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [speed, setSpeed] = useState(5);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const markerRef = useRef<any>(null);
  const traceLineRef = useRef<any>(null);
  const playingRef = useRef(false);

  const totalPoints = points.length;

  const cancelAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const updateMarker = useCallback(
    (index: number) => {
      if (!map || !points.length) return;
      const pt = points[Math.min(index, points.length - 1)];

      if (!markerRef.current) {
        markerRef.current = new window.AMap.Marker({
          position: [pt.lon, pt.lat],
          offset: new window.AMap.Pixel(-10, -10),
          content: `<div style="width:20px;height:20px;border-radius:50%;background:#ff4d4f;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
          zIndex: 100,
        });
        markerRef.current.setMap(map);
      } else {
        markerRef.current.setPosition([pt.lon, pt.lat]);
      }

      if (traceLineRef.current) {
        traceLineRef.current.setMap(null);
      }
      const tracedPath = points.slice(0, index + 1).map((p) => [p.lon, p.lat]);
      if (tracedPath.length >= 2) {
        traceLineRef.current = new window.AMap.Polyline({
          path: tracedPath,
          strokeColor: '#ff4d4f',
          strokeWeight: 3,
          strokeOpacity: 0.7,
          lineJoin: 'round',
        });
        traceLineRef.current.setMap(map);
      }
    },
    [map, points]
  );

  useEffect(() => {
    return () => {
      cancelAnimation();
      if (markerRef.current) {
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
      if (traceLineRef.current) {
        traceLineRef.current.setMap(null);
        traceLineRef.current = null;
      }
    };
  }, [cancelAnimation]);

  useEffect(() => {
    playingRef.current = playing;
    if (!playing) {
      cancelAnimation();
      return;
    }

    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (!playingRef.current) return;

      const dt = now - lastTimeRef.current;
      lastTimeRef.current = now;

      setCurrentIndex((prev) => {
        // speed = points per 50ms, scaled by actual elapsed time
        const advance = speed * (dt / 50);
        const next = prev + advance;
        if (next >= totalPoints - 1) {
          setPlaying(false);
          playingRef.current = false;
          return totalPoints - 1;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimation();
  }, [playing, speed, totalPoints, cancelAnimation]);

  useEffect(() => {
    updateMarker(currentIndex);
  }, [currentIndex, updateMarker]);

  const handlePlayPause = () => {
    if (currentIndex >= totalPoints - 1 && !playing) {
      setCurrentIndex(0);
    }
    setPlaying(!playing);
  };

  const handleReset = () => {
    setPlaying(false);
    setCurrentIndex(0);
    updateMarker(0);
  };

  const handleSliderChange = (value: number) => {
    setPlaying(false);
    setCurrentIndex(value);
  };

  const currentPt = points[currentIndex] || points[0];
  if (!currentPt) return null;

  const progress = totalPoints > 1 ? ((currentIndex / (totalPoints - 1)) * 100).toFixed(0) : '0';

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'rgba(0,0,0,0.8)',
        padding: '12px 16px',
        zIndex: 10,
        color: '#fff',
      }}
    >
      {/* Stats row */}
      <div style={{ display: 'flex', gap: 24, marginBottom: 8, flexWrap: 'wrap' }}>
        <div>
          <Text style={{ color: '#aaa', fontSize: 11 }}>速度</Text>
          <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
            {currentPt.speed.toFixed(1)}
            <span style={{ fontSize: 12, fontWeight: 400 }}> km/h</span>
          </div>
        </div>
        <div>
          <Text style={{ color: '#aaa', fontSize: 11 }}>海拔</Text>
          <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
            {currentPt.ele.toFixed(0)}
            <span style={{ fontSize: 12, fontWeight: 400 }}> m</span>
          </div>
        </div>
        <div>
          <Text style={{ color: '#aaa', fontSize: 11 }}>距离</Text>
          <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
            {(currentPt.dist / 1000).toFixed(2)}
            <span style={{ fontSize: 12, fontWeight: 400 }}> km</span>
          </div>
        </div>
        <div>
          <Text style={{ color: '#aaa', fontSize: 11 }}>坡度</Text>
          <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
            {currentPt.gradient > 0 ? '+' : ''}
            {currentPt.gradient.toFixed(1)}
            <span style={{ fontSize: 12, fontWeight: 400 }}> %</span>
          </div>
        </div>
        <div>
          <Text style={{ color: '#aaa', fontSize: 11 }}>进度</Text>
          <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
            {progress}
            <span style={{ fontSize: 12, fontWeight: 400 }}> %</span>
          </div>
        </div>
      </div>

      {/* Controls row */}
      <Space style={{ width: '100%' }} size="middle">
        <Button
          type="text"
          icon={playing ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
          onClick={handlePlayPause}
          style={{ color: '#fff', fontSize: 22 }}
          size="large"
        />
        <Button
          type="text"
          icon={<ReloadOutlined />}
          onClick={handleReset}
          style={{ color: '#fff' }}
          size="large"
        />
        <Select
          value={speed}
          onChange={setSpeed}
          size="small"
          style={{ width: 70 }}
          options={[
            { value: 1, label: '1x' },
            { value: 3, label: '3x' },
            { value: 5, label: '5x' },
            { value: 10, label: '10x' },
            { value: 20, label: '20x' },
          ]}
        />
        <div style={{ flex: 1 }}>
          <Slider
            min={0}
            max={totalPoints - 1}
            value={currentIndex}
            onChange={handleSliderChange}
            tooltip={{ formatter: (v) => `${((v || 0) / (totalPoints - 1) * 100).toFixed(0)}%` }}
            style={{ margin: 0 }}
          />
        </div>
      </Space>
    </div>
  );
}
