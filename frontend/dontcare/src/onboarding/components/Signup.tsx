import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../shared/components/ui/button';
import { ONBOARDING_TEXT } from '@/onboarding/constants/ONBOARDING_TEXT';
import { subscribeEmail } from '@/onboarding/services/subscribeService';
import type { SubscribeRequest } from '@/onboarding/types/onboardingTypes';

const Schema = z.object({ email: z.string().email() });
type FormValues = z.infer<typeof Schema>;

export function Signup() {
  const { register, handleSubmit, formState, reset } = useForm<FormValues>({
    resolver: zodResolver(Schema),
    mode: 'onSubmit',
  });

  async function onSubmit(values: FormValues) {
    const controller = new AbortController();
    try {
      const payload: SubscribeRequest = { email: values.email };
      await subscribeEmail(payload, controller.signal);
      reset();
      document.getElementById('ob-success')?.focus();
    } catch {
      document.getElementById('ob-error')?.focus();
    }
  }

  return (
    <section className="relative z-10">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <div className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-xs text-white/80">
              {ONBOARDING_TEXT.BADGE}
            </div>
            <h2 className="mt-3 text-2xl font-semibold">
              <span className="gradient-text">{ONBOARDING_TEXT.PROMO}</span>
            </h2>
            <p className="mt-2 text-sm text-white/80">{ONBOARDING_TEXT.PROMO_DESC}</p>
          </div>

          <div className="rounded-xl border border-white/15 p-4">
            <form onSubmit={handleSubmit(onSubmit)} noValidate aria-labelledby="ob-subscribe-title">
              <label id="ob-subscribe-title" className="sr-only">Subscribe</label>
              <div className="flex items-center gap-3">
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="johndoe@business.com"
                  aria-invalid={!!formState.errors.email || undefined}
                  className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  {...register('email')}
                />
                <Button type="submit" className="btn-cta-primary">
                  {ONBOARDING_TEXT.CTA_PRIMARY}
                </Button>
              </div>

              {formState.isSubmitSuccessful && (
                <div id="ob-success" tabIndex={-1} role="region" aria-live="polite" className="mt-3 text-sm">
                  <span className="gradient-text">Thank you! Your submission has been received!</span>
                </div>
              )}
              {formState.errors.email && (
                <div id="ob-error" tabIndex={-1} role="region" aria-live="assertive" className="mt-3 text-sm text-red-300">
                  <span className="gradient-text">Ooops! Something went wrong.</span>
                </div>
              )}
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-white/90">
              <Item text="Free 7-day trial" />
              <Item text="Cancel anytime" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Item({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path d="M14.53 5.03L6.53 13.03a.9.9 0 01-1.27 0L1.97 9.53" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      {text}
    </span>
  );
}
