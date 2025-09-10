import { PasswordResetForm } from '@/auth/components/forms/PasswordResetForm';
import { Layout } from '@/shared/components/Layout';

export const PasswordResetPage = () => {
  return (
    <Layout>
      <div className="flex min-h-screen items-center justify-center">
        <PasswordResetForm />
      </div>
    </Layout>
  );
};
