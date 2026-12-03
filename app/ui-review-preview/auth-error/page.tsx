'use client';

import AuthError from '@/app/(auth)/error';

const previewError = Object.assign(new Error('Preview: kesalahan form autentikasi'), {
  digest: 'preview-auth-500',
});

export default function AuthErrorPreviewPage() {
  return <AuthError error={previewError} reset={() => {}} />;
}
