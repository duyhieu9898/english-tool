import { ArrowRight } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';
import { Badge } from './Badge';
import { Input, Textarea } from './Field';
import { ProgressBar } from './ProgressBar';
import { Notice } from './Notice';

export function ButtonGallery() {
  return (
    <div className="min-h-screen bg-canvas p-4 text-ink sm:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-heading font-bold">LingoMe · Giao diện học</h1>
        <Card className="space-y-5">
          <Badge color="teal">A1.1 · Làm quen</Badge>
          <h2 className="text-2xl font-bold">
            Tìm tên và thông tin liên lạc trên mẫu đăng ký thẻ học viên
          </h2>
          <ProgressBar label="Đọc hồ sơ" progress={25} showValue />
          <label className="block">
            Tên giả
            <Input placeholder="Anna" className="mt-2" />
          </label>
          <label className="block">
            Ghi chú
            <Textarea className="mt-2" placeholder="Mình còn nhầm trường nào?" />
          </label>
          <div className="flex flex-wrap gap-3">
            <Button>
              Continue <ArrowRight />
            </Button>
            <Button variant="secondary">Để sau</Button>
            <Button disabled>Chưa chọn</Button>
          </div>
        </Card>
        <Notice state="loading">Đang tải bài học…</Notice>
        <Notice state="empty">Bạn chưa lưu cụm từ nào.</Notice>
        <Notice state="success">Đã lưu trên máy.</Notice>
        <Notice state="error" onRetry={() => {}}>
          Chưa gửi được kết quả. Bản nháp vẫn còn trên máy.
        </Notice>
      </div>
    </div>
  );
}
