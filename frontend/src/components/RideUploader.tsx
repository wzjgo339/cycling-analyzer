import { useState } from 'react';
import { Upload, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import * as api from '../api/rides';

const { Dragger } = Upload;

interface RideUploaderProps {
  onSuccess: () => void;
}

export default function RideUploader({ onSuccess }: RideUploaderProps) {
  const [uploading, setUploading] = useState(false);

  const props: UploadProps = {
    name: 'file',
    multiple: false,
    accept: '.gpx',
    showUploadList: false,
    customRequest: async (options: any) => {
      setUploading(true);
      try {
        await api.uploadRide(options.file);
        message.success(`${options.file.name} 上传成功`);
        options.onSuccess?.({}, options.file);
        onSuccess();
      } catch (e: any) {
        message.error(e.message || '上传失败');
        options.onError?.(e);
      } finally {
        setUploading(false);
      }
    },
    beforeUpload: (file) => {
      const isValid = file.name.toLowerCase().endsWith('.gpx');
      if (!isValid) {
        message.error('只支持 .gpx 格式的骑行数据文件');
      }
      return isValid || Upload.LIST_IGNORE;
    },
  };

  return (
    <Dragger {...props} disabled={uploading}>
      <p className="ant-upload-drag-icon">
        <InboxOutlined />
      </p>
      <p className="ant-upload-text">点击或拖拽 GPX 文件到此区域上传</p>
      <p className="ant-upload-hint">从码表或运动 APP 导出的 .gpx 骑行轨迹文件</p>
    </Dragger>
  );
}
