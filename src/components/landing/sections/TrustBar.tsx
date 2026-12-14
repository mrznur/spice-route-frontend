
import {
  QrCode,
  Languages,
  LayoutDashboard,
  GitBranch,
} from 'lucide-react';

const capabilities = [
  {
    icon: QrCode,
    title: 'QR-based feedback',
    description:
      'Guests can open the feedback form directly from a table QR code.',
  },
  {
    icon: Languages,
    title: 'English and Bengali',
    description:
      'Let guests share their experience in the language they prefer.',
  },
  {
    icon: LayoutDashboard,
    title: 'One central dashboard',
    description:
      'Review restaurant feedback and ratings from one organized workspace.',
  },
  {
    icon: GitBranch,
    title: 'Multi-branch management',
    description:
      'Manage multiple restaurant branches with role-based access.',
  },
];

export function TrustBar() {
  return (
    <section
      aria-label="SpiceRoute platform capabilities"
      className="relative border-y py-12 sm:py-16"
      style={{
        background: 'var(--ds-surface)',
        borderColor: 'var(--ds-border)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 text-center">
          <p
            className="text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: 'var(--ds-accent-text)' }}
          >
            Designed for restaurant operations
          </p>

          <h2
            className="mt-3 text-xl font-bold sm:text-2xl"
            style={{ color: 'var(--ds-text)' }}
          >
            Everything starts with listening to your guests.
          </h2>

          <p
            className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed"
            style={{ color: 'var(--ds-text-2)' }}
          >
            A practical feedback workflow that connects guest experiences
            with the people managing your restaurant.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="rounded-xl p-5 transition-colors duration-200 hover:bg-white/[0.03]"
                style={{
                  background: 'var(--ds-bg)',
                  border: '1px solid var(--ds-border)',
                }}
              >
                <div
                  className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg"
                  style={{
                    background: 'var(--ds-accent-muted)',
                    color: 'var(--ds-accent-text)',
                  }}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>

                <h3
                  className="text-sm font-semibold"
                  style={{ color: 'var(--ds-text)' }}
                >
                  {item.title}
                </h3>

                <p
                  className="mt-2 text-xs leading-relaxed"
                  style={{ color: 'var(--ds-text-2)' }}
                >
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
