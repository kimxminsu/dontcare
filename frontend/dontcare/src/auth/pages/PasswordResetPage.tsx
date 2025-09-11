import { PasswordResetForm } from '@/auth/components/reset_password/PasswordResetForm';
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
