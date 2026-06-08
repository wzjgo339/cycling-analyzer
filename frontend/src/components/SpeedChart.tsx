import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { Spin, Alert } from 'antd';
import { samplePoints } from '../utils/sample';

const MAX_CHART_POINTS = 1000;

interface SpeedChartProps {
  data: { dist: number; speed: number }[];
  loading?: boolean;
}

export default function SpeedChart({ data, loading }: SpeedChartProps) {
  const chartData = useMemo(() => samplePoints(data, MAX_CHART_POINTS), [data]);

  if (loading) {
    return (
      <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin />
      </div>
    );
  }

  if (!data.length) {
    return (
      <Alert
        message="暂无速度数据"
        description="GPX 文件中缺少时间戳信息，无法计算速度。请确认你的码表或运动 APP 导出了包含时间戳的完整 GPX 文件。"
        type="warning"
        showIcon
      />
    );
  }

  const maxSpeed = Math.max(...chartData.map((d) => d.speed), 1);

  const option = {
    grid: { top: 10, right: 15, bottom: 30, left: 50 },
    xAxis: {
      type: 'value',
      name: '距离 (km)',
      nameLocation: 'center',
      nameGap: 18,
      axisLabel: {
        formatter: (v: number) => (v / 1000).toFixed(1),
      },
    },
    yAxis: {
      type: 'value',
      name: '速度 (km/h)',
      min: 0,
      max: Math.ceil(maxSpeed / 5) * 5 + 5,
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const p = params[0];
        return `距离: ${(p.value[0] / 1000).toFixed(2)} km<br/>速度: ${p.value[1].toFixed(1)} km/h`;
      },
    },
    visualMap: {
      show: false,
      dimension: 1,
      min: 0,
      max: Math.max(maxSpeed, 30),
      inRange: { color: ['#22c55e', '#eab308', '#f97316', '#ef4444'] },
    },
    series: [
      {
        type: 'line',
        data: chartData.map((d) => [d.dist, d.speed]),
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#eab308', width: 2 },
        areaStyle: { opacity: 0.15 },
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: 200 }} />;
}
