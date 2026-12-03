'use client';

import DashboardError from '@/app/dashboard/error';

const previewError = Object.assign(new Error('Preview: kesalahan data dashboard'), {
  digest: 'preview-dashboard-500',
});

export default function DashboardErrorPreviewPage() {
  return <DashboardError error={previewError} reset={() => {}} />;
}
