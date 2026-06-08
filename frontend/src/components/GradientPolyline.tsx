import { useEffect, useRef } from 'react';
import type { TrackPoint, GradientSegment } from '../types/ride';

interface GradientPolylineProps {
  map: any;
  points: TrackPoint[];
  segments: GradientSegment[];
}

export default function GradientPolyline({ map, points, segments }: GradientPolylineProps) {
  const polylinesRef = useRef<any[]>([]);

  useEffect(() => {
    if (!map || !points.length) return;

    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    if (segments.length === 0) {
      const path = points.map((p) => [p.lon, p.lat]);
      const polyline = new window.AMap.Polyline({
        path,
        strokeColor: '#1677ff',
        strokeWeight: 4,
        strokeOpacity: 0.8,
        lineJoin: 'round',
      });
      polyline.setMap(map);
      polylinesRef.current.push(polyline);
    } else {
      for (const seg of segments) {
        const segPoints = points.slice(seg.start_idx, seg.end_idx + 1);
        if (segPoints.length < 2) continue;

        const path = segPoints.map((p) => [p.lon, p.lat]);
        const polyline = new window.AMap.Polyline({
          path,
          strokeColor: seg.color,
          strokeWeight: 5,
          strokeOpacity: 0.85,
          lineJoin: 'round',
        });
        polyline.setMap(map);
        polylinesRef.current.push(polyline);
      }
    }

    map.setFitView(polylinesRef.current.filter((p) => p.getPath().length > 0));

    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [map, points, segments]);

  return null;
}
