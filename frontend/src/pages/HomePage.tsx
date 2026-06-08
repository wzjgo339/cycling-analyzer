import { useState, useEffect, useCallback } from 'react';
import { Typography, Divider, message } from 'antd';
import RideUploader from '../components/RideUploader';
import RideList from '../components/RideList';
import * as api from '../api/rides';
import type { RideListItem } from '../types/ride';

const { Title } = Typography;

export default function HomePage() {
  const [rides, setRides] = useState<RideListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRides = useCallback(async (p: number, ps: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.getRides(p, ps);
      setRides(result.items);
      setTotal(result.total);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRides(page, pageSize);
  }, [page, pageSize, fetchRides]);

  const handleDelete = async (id: string) => {
    try {
      await api.deleteRide(id);
      message.success('已删除');
      fetchRides(page, pageSize);
    } catch (e: any) {
      message.error(e.message || '删除失败，请重试');
    }
  };

  const handlePageChange = (p: number, ps: number) => {
    setPage(p);
    setPageSize(ps);
  };

  const handleUploadSuccess = () => {
    setPage(1);
    fetchRides(1, pageSize);
  };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <Title level={4}>上传骑行数据</Title>
      <RideUploader onSuccess={handleUploadSuccess} />

      <Divider />

      <Title level={4}>骑行记录</Title>
      <RideList
        data={rides}
        total={total}
        page={page}
        pageSize={pageSize}
        loading={loading}
        error={error}
        onPageChange={handlePageChange}
        onDelete={handleDelete}
      />
    </div>
  );
}
