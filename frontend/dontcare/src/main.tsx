import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import '@/index.css';
import { App } from '@/App';

const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    children: [
      {
        index: true,
        async lazy() {
          const { OnboardingPage } = await import('@/onboarding/components/OnboardingPage');
          return { Component: OnboardingPage };
        },
      },
      {
        path: '/login',
        async lazy() {
          const { LoginPage } = await import('@/auth/components/LoginPage');
          return { Component: LoginPage };
        },
      },
      {
        path: '/signup',
        async lazy() {
          const { SignupPage } = await import('@/auth/components/SignupPage');
          return { Component: SignupPage };
        },
      },
      {
        path: '/home',
        async lazy() {
          const { HomePage } = await import('@/home/components/HomePage');
          return { Component: HomePage };
        },
      },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
