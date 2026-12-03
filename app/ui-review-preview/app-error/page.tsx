'use client';

import AppError from '@/app/error';

const previewError = Object.assign(new Error('Preview: kesalahan halaman publik'), {
  digest: 'preview-app-500',
});

export default function AppErrorPreviewPage() {
  return <AppError error={previewError} reset={() => {}} />;
}
