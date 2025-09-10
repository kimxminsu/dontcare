import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import '@/index.css';
import { App } from '@/App';
import { HydrateFallback } from '@/shared/components/HydrateFallback';
import { QueryProvider } from '@/shared/components/QueryProvider';

const router = createBrowserRouter(
  [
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
            const { LoginPage } = await import('@/auth/pages/LoginPage');
            return { Component: LoginPage };
          },
          HydrateFallback: HydrateFallback,
        },
        {
          path: '/signup',
          async lazy() {
            const { SignupPage } = await import('@/auth/pages/SignupPage');
            return { Component: SignupPage };
          },
          HydrateFallback: HydrateFallback,
        },
        {
          path: '/password-reset',
          async lazy() {
            const { PasswordResetPage } = await import('@/auth/pages/PasswordResetPage');
            return { Component: PasswordResetPage };
          },
          HydrateFallback: HydrateFallback,
        },
        {
          path: '/home',
          async lazy() {
            const { HomePage } = await import('@/home/HomePage');
            return { Component: HomePage };
          },
          HydrateFallback: HydrateFallback,
        },
      ],
    },
  ],
  {
    future: {
      v7_partialHydration: true,
    },
  },
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  </StrictMode>,
);
