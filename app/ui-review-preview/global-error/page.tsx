'use client';

import GlobalError from '@/app/global-error';

const previewError = Object.assign(new Error('Preview: kesalahan root layout'), {
  digest: 'preview-global-500',
});

export default function GlobalErrorPreviewPage() {
  return <GlobalError error={previewError} reset={() => {}} />;
}
