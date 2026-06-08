import { Card, Col, Row, Skeleton, Statistic } from 'antd';
import {
  CompassOutlined,
  RiseOutlined,
  ThunderboltOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import type { RideSummary } from '../types/ride';

interface RideSummaryCardsProps {
  summary: RideSummary | null;
  loading?: boolean;
}

export default function RideSummaryCards({ summary, loading }: RideSummaryCardsProps) {
  if (loading) {
    return (
      <Row gutter={[8, 8]}>
        {[1, 2, 3, 4].map((i) => (
          <Col span={12} key={i}>
            <Card size="small">
              <Skeleton active paragraph={{ rows: 1 }} />
            </Card>
          </Col>
        ))}
      </Row>
    );
  }

  if (!summary) return null;

  const stats = [
    {
      title: '总距离',
      value: (summary.total_distance / 1000).toFixed(1),
      suffix: 'km',
      prefix: <CompassOutlined />,
    },
    {
      title: '累计爬升',
      value: summary.total_elevation_gain.toFixed(0),
      suffix: 'm',
      prefix: <RiseOutlined />,
    },
    {
      title: '均速 / 极速',
      value: `${summary.avg_speed.toFixed(1)} / ${summary.max_speed.toFixed(1)}`,
      suffix: 'km/h',
      prefix: <ThunderboltOutlined />,
    },
    {
      title: '运动时间',
      value: formatDuration(summary.moving_time),
      suffix: '',
      prefix: <ClockCircleOutlined />,
    },
  ];

  return (
    <Row gutter={[8, 8]}>
      {stats.map((s) => (
        <Col span={12} key={s.title}>
          <Card size="small">
            <Statistic
              title={s.title}
              value={s.value}
              suffix={s.suffix}
              prefix={s.prefix}
              valueStyle={{ fontSize: 18 }}
            />
          </Card>
        </Col>
      ))}
    </Row>
  );
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}min`;
}
