import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { Spin, Alert } from 'antd';
import { samplePoints } from '../utils/sample';

const MAX_CHART_POINTS = 1000;

interface ElevationChartProps {
  data: { dist: number; ele: number }[];
  loading?: boolean;
}

export default function ElevationChart({ data, loading }: ElevationChartProps) {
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
        message="暂无海拔数据"
        description="GPX 文件中没有海拔信息。请确认你的码表或运动 APP 导出了包含海拔的完整 GPX 文件。"
        type="warning"
        showIcon
      />
    );
  }

  const elevations = chartData.map((d) => d.ele);
  const minEle = Math.min(...elevations);
  const maxEle = Math.max(...elevations);
  const hasElevation = maxEle - minEle > 1;

  const options: any = {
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
      name: '海拔 (m)',
      ...(hasElevation ? {} : { min: 0, max: 10 }),
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const p = params[0];
        return `距离: ${(p.value[0] / 1000).toFixed(2)} km<br/>海拔: ${p.value[1].toFixed(1)} m`;
      },
    },
    series: [
      {
        type: 'line',
        data: chartData.map((d) => [d.dist, d.ele]),
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#3b82f6', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59,130,246,0.3)' },
              { offset: 1, color: 'rgba(59,130,246,0.02)' },
            ],
          },
        },
      },
    ],
  };

  return (
    <div>
      {!hasElevation && (
        <Alert
          message="海拔数据全为 0，GPX 文件中可能未包含海拔信息"
          type="warning"
          showIcon
          style={{ marginBottom: 8, fontSize: 12 }}
        />
      )}
      <ReactECharts option={options} style={{ height: 200 }} />
    </div>
  );
}
