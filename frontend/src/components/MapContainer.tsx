import { useEffect, useRef, useState } from 'react';
import { Spin, Alert, Button } from 'antd';
import { initAMap } from '../config/amap';

interface MapContainerProps {
  onMapReady?: (map: any) => void;
  center?: [number, number];
  zoom?: number;
}

export default function MapContainer({ onMapReady, center, zoom }: MapContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const createMap = () => {
    if (!containerRef.current) return;
    setLoading(true);
    setError(null);

    initAMap()
      .then((AMap) => {
        if (mapRef.current) {
          mapRef.current.destroy();
          mapRef.current = null;
        }
        const map = new AMap.Map(containerRef.current!, {
          viewMode: '2D',
          zoom: zoom ?? 14,
          center: center ?? [116.397428, 39.90923],
          mapStyle: 'amap://styles/light',
          resizeEnable: true,
        });
        map.addControl(new AMap.Scale());
        map.addControl(new AMap.ToolBar());
        mapRef.current = map;
        setLoading(false);
        onMapReady?.(map);
      })
      .catch((e: Error) => {
        setError(e.message || 'Failed to load AMap');
        setLoading(false);
      });
  };

  useEffect(() => {
    createMap();
    return () => {
      if (mapRef.current) {
        mapRef.current.destroy();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {loading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f5f5f5',
            zIndex: 10,
          }}
        >
          <Spin tip="加载地图中..." />
        </div>
      )}
      {error && (
        <div style={{ position: 'absolute', top: 8, left: 8, right: 8, zIndex: 10 }}>
          <Alert
            message="地图加载失败"
            description={error}
            type="error"
            showIcon
            action={
              <Button size="small" onClick={createMap}>
                重试
              </Button>
            }
          />
        </div>
      )}
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
