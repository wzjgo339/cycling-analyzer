import { useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button, Spin, Result, Typography, Divider, Alert } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import MapContainer from '../components/MapContainer';
import GradientPolyline from '../components/GradientPolyline';
import RideReplay from '../components/RideReplay';
import ElevationChart from '../components/ElevationChart';
import SpeedChart from '../components/SpeedChart';
import RideSummaryCards from '../components/RideSummaryCards';
import { useRideDetail } from '../hooks/useRideDetail';

const { Title } = Typography;

export default function RidePage() {
  const { id } = useParams<{ id: string }>();
  const { ride, analytics, rideLoading, analyticsLoading, error } = useRideDetail(id);
  const [mapInstance, setMapInstance] = useState<any>(null);

  const handleMapReady = useCallback((map: any) => {
    setMapInstance(map);
  }, []);

  if (rideLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <Spin size="large" tip="加载骑行数据中..." />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 48 }}>
        <Result
          status="error"
          title="加载失败"
          subTitle={error}
          extra={
            <Link to="/">
              <Button type="primary">返回首页</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (!ride) {
    return (
      <div style={{ padding: 48 }}>
        <Result
          status="404"
          title="未找到骑行记录"
          extra={
            <Link to="/">
              <Button type="primary">返回首页</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 64px)' }}>
      {/* Map area */}
      <div style={{ flex: 1, position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 10,
            background: 'rgba(255,255,255,0.95)',
            borderRadius: 6,
            padding: '4px 8px',
          }}
        >
          <Link to="/">
            <Button type="text" icon={<ArrowLeftOutlined />}>
              返回列表
            </Button>
          </Link>
        </div>
        <MapContainer
          onMapReady={handleMapReady}
          center={
            ride?.track_points?.[0]
              ? [ride.track_points[0].lon, ride.track_points[0].lat]
              : undefined
          }
        />
        {mapInstance && ride.track_points.length > 0 && (
          <GradientPolyline
            map={mapInstance}
            points={ride.track_points}
            segments={analytics?.gradient_segments || []}
          />
        )}
        {mapInstance && ride.track_points.length > 0 && (
          <RideReplay map={mapInstance} points={ride.track_points} />
        )}
      </div>

      {/* Side panel */}
      <div
        style={{
          width: 380,
          minWidth: 380,
          overflowY: 'auto',
          padding: '16px',
          borderLeft: '1px solid #f0f0f0',
          background: '#fff',
        }}
      >
        <Title level={5} style={{ marginBottom: 12 }}>
          {ride.name}
        </Title>

        {ride.diagnostics && (!ride.diagnostics.has_elevation || !ride.diagnostics.has_timestamps) && (
          <Alert
            message="数据不完整"
            description={
              <div>
                {!ride.diagnostics.has_elevation && <div>GPX 文件中无海拔数据，坡度和爬升均为 0。</div>}
                {!ride.diagnostics.has_timestamps && <div>GPX 文件中无时间戳，无法计算速度。</div>}
                <div style={{ marginTop: 4, color: '#666' }}>
                  共 {ride.diagnostics.point_count} 个轨迹点
                  {ride.diagnostics.elevation_values > 0 && `，${ride.diagnostics.elevation_values} 个含海拔`}
                </div>
              </div>
            }
            type="warning"
            showIcon
            style={{ marginBottom: 12 }}
          />
        )}

        <RideSummaryCards summary={ride.summary} />

        {analytics?.gradient_segments && analytics.gradient_segments.length > 0 && (
          <div style={{ marginTop: 12, fontSize: 12, color: '#888' }}>
            坡度图例：
            {['#1d4ed8', '#3b82f6', '#60a5fa', '#22c55e', '#eab308', '#f97316', '#ef4444', '#b91c1c'].map(
              (color, i) => {
                const labels = ['陡降', '中降', '缓降', '平路', '缓坡', '中坡', '陡坡', '极陡'];
                return (
                  <span key={color} style={{ marginLeft: 8 }}>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 10,
                        height: 10,
                        borderRadius: 2,
                        background: color,
                        verticalAlign: 'middle',
                        marginRight: 2,
                      }}
                    />
                    {labels[i]}
                  </span>
                );
              }
            )}
          </div>
        )}

        <Divider style={{ margin: '16px 0' }} />

        <Title level={5}>海拔剖面图</Title>
        <ElevationChart data={analytics?.elevation_profile || []} loading={analyticsLoading} />

        <Divider style={{ margin: '16px 0' }} />

        <Title level={5}>速度曲线图</Title>
        <SpeedChart data={analytics?.speed_profile || []} loading={analyticsLoading} />
      </div>
    </div>
  );
}
