import { useEffect, useRef, useState } from 'react';
import { initAMap } from '../config/amap';

export function useAmap(containerId: string) {
  const mapRef = useRef<any>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let map: any = null;

    initAMap()
      .then((AMap) => {
        if (mapRef.current) return; // already initialized
        map = new AMap.Map(containerId, {
          viewMode: '2D',
          zoom: 13,
          center: [116.397428, 39.90923],
          mapStyle: 'amap://styles/light',
        });
        map.addControl(new AMap.Scale());
        map.addControl(new AMap.ToolBar());
        mapRef.current = map;
        setLoaded(true);
      })
      .catch((e: Error) => {
        setError(e.message || 'Failed to load AMap');
      });

    return () => {
      if (map) {
        map.destroy();
        map = null;
        mapRef.current = null;
      }
    };
  }, [containerId]);

  return { map: mapRef.current, loaded, error };
}
