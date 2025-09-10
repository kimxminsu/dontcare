import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import '@/index.css';
import { App } from '@/App';
import { HydrateFallback } from '@/shared/components/HydrateFallback';

const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
    HydrateFallback: HydrateFallback,
    children: [
      {
        index: true,
        async lazy() {
          const { OnboardingPage } = await import('@/onboarding/components/OnboardingPage');
          return { Component: OnboardingPage };
        },
        HydrateFallback: HydrateFallback,
      },
      {
        path: '/login',
        async lazy() {
          const { LoginPage } = await import('@/auth/components/LoginPage');
          return { Component: LoginPage };
        },
        HydrateFallback: HydrateFallback,
      },
      {
        path: '/signup',
        async lazy() {
          const { SignupPage } = await import('@/auth/components/SignupPage');
          return { Component: SignupPage };
        },
        HydrateFallback: HydrateFallback,
      },
      {
        path: '/home',
        async lazy() {
          const { HomePage } = await import('@/home/components/HomePage');
          return { Component: HomePage };
        },
        HydrateFallback: HydrateFallback,
      },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
