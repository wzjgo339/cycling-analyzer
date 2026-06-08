import { Table, Button, Popconfirm, Skeleton, Empty, Alert, Space } from 'antd';
import { DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import type { RideListItem } from '../types/ride';
import dayjs from 'dayjs';

interface RideListProps {
  data: RideListItem[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
  onPageChange: (page: number, pageSize: number) => void;
  onDelete: (id: string) => void;
}

export default function RideList({
  data,
  total,
  page,
  pageSize,
  loading,
  error,
  onPageChange,
  onDelete,
}: RideListProps) {
  const navigate = useNavigate();

  if (error) {
    return <Alert message="加载失败" description={error} type="error" showIcon />;
  }

  const columns: ColumnsType<RideListItem> = [
    {
      title: '骑行名称',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: '文件名',
      dataIndex: 'filename',
      key: 'filename',
      ellipsis: true,
      width: 200,
    },
    {
      title: '日期',
      dataIndex: ['summary', 'start_time'],
      key: 'date',
      width: 160,
      render: (v: string | null) => (v ? dayjs(v).format('YYYY-MM-DD HH:mm') : '-'),
    },
    {
      title: '距离',
      dataIndex: ['summary', 'total_distance'],
      key: 'distance',
      width: 100,
      render: (v: number) => (v != null && v > 0 ? `${(v / 1000).toFixed(1)} km` : '-'),
    },
    {
      title: '爬升',
      dataIndex: ['summary', 'total_elevation_gain'],
      key: 'elevation',
      width: 80,
      render: (v: number) => (v != null ? `${v.toFixed(0)} m` : '-'),
    },
    {
      title: '均速',
      dataIndex: ['summary', 'avg_speed'],
      key: 'speed',
      width: 80,
      render: (v: number) => (v != null && v > 0 ? `${v.toFixed(1)} km/h` : '-'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 140,
      render: (_: any, record: RideListItem) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/rides/${record._id}`)}
          >
            查看
          </Button>
          <span onClick={(e) => e.stopPropagation()}>
            <Popconfirm
              title="确定删除这条骑行记录？"
              onConfirm={() => onDelete(record._id)}
            >
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </span>
        </Space>
      ),
    },
  ];

  if (loading && data.length === 0) {
    return <Skeleton active paragraph={{ rows: 6 }} />;
  }

  if (!loading && data.length === 0) {
    return <Empty description="暂无骑行记录，上传 GPX 文件开始分析" />;
  }

  return (
    <Table
      columns={columns}
      dataSource={data}
      rowKey="_id"
      loading={loading}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: ['10', '20', '50'],
        showTotal: (t) => `共 ${t} 条记录`,
        onChange: onPageChange,
      }}
      onRow={(record) => ({
        onClick: () => navigate(`/rides/${record._id}`),
        style: { cursor: 'pointer' },
      })}
      size="middle"
    />
  );
}
