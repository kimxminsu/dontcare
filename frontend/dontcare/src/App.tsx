import { Outlet } from 'react-router-dom';
import { Layout } from '@/shared/components/Layout';

function App() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export { App };
