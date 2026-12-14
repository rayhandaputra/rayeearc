import { ArrowUp, Box, Check } from 'lucide-react';
import type { LandingStep } from '../types';

interface LandingStepsProps {
  eyebrow: string;
  title: string;
  steps: LandingStep[];
}

function StepIconBadge({
  tone,
  icon,
}: {
  tone: LandingStep['tone'];
  icon: LandingStep['icon'];
}) {
  const bgMap: Record<LandingStep['tone'], string> = {
    blue: 'bg-[var(--landing-blue)] text-[var(--landing-on-navy)]',
    purple: 'bg-[var(--landing-purple)] text-[var(--landing-on-navy)]',
    gold: 'bg-[var(--landing-gold)] text-[var(--landing-navy)]',
  };

  const iconEl =
    icon === 'upload' ? (
      <ArrowUp className="h-5 w-5 stroke-[2.5]" />
    ) : icon === 'check' ? (
      <Check className="h-5 w-5 stroke-[2.5]" />
    ) : (
      <Box className="h-5 w-5 stroke-[2.2]" />
    );

  return (
    <div
      className={`flex h-11 w-11 items-center justify-center rounded-full shadow-md shadow-[var(--landing-shadow)] ${bgMap[tone]}`}
    >
      {iconEl}
    </div>
  );
}

export function LandingSteps({ eyebrow, title, steps }: LandingStepsProps) {
  return (
    <section id="cara-pesan" className="bg-[var(--landing-surface-tint)] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Section Heading */}
        <div className="text-center">
          <p className="text-xs font-bold text-[var(--landing-blue)]">{eyebrow}</p>
          <h2 className="mt-1 text-2xl font-extrabold text-[var(--landing-navy)] sm:text-3xl">
            {title}
          </h2>
        </div>

        {/* 3-Column Step Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-[var(--landing-border)] bg-[var(--landing-card-bg)] p-7 shadow-sm shadow-[var(--landing-shadow)] transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between">
                <StepIconBadge tone={step.tone} icon={step.icon} />
                <span className="text-2xl font-extrabold tracking-tight text-[var(--landing-border)]">
                  {step.number}
                </span>
              </div>

              <h3 className="mt-6 text-base font-bold text-[var(--landing-navy)]">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--landing-text-muted)] sm:text-sm">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
