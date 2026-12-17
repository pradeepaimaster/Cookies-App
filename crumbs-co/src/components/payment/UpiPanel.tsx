import { useMemo, useState, type FormEvent } from 'react';
import { Smartphone } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/lib/utils';

/** Decorative mock QR code (deterministic pattern seeded by the amount). */
function MockQR({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const N = 25;
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const rand = () => {
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      return ((h >>> 0) % 1000) / 1000;
    };
    const inFinder = (x: number, y: number) =>
      (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
    const out: [number, number][] = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inFinder(x, y) && rand() > 0.5) out.push([x, y]);
    return { N, out };
  }, [seed]);

  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="#3E2723" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#3E2723" />
    </g>
  );

  return (
    <svg viewBox={`-1 -1 ${cells.N + 2} ${cells.N + 2}`} className="h-44 w-44 rounded-xl bg-white p-2 shadow-sm" role="img" aria-label="Sample UPI QR code (demo)" shapeRendering="crispEdges">
      <rect x="-1" y="-1" width={cells.N + 2} height={cells.N + 2} fill="#fff" />
      {cells.out.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#3E2723" />
      ))}
      {finder(0, 0)}
      {finder(cells.N - 7, 0)}
      {finder(0, cells.N - 7)}
    </svg>
  );
}

export function UpiPanel({ amount, onPay }: { amount: number; onPay: () => void }) {
  const [upi, setUpi] = useState('');
  const [error, setError] = useState<string>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upi.trim())) {
      setError('Enter a valid UPI ID, like name@okbank');
      return;
    }
    onPay();
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 md:items-center">
      <div className="flex flex-col items-center gap-3 text-center">
        <MockQR seed={`crumbs-${amount}`} />
        <p className="text-sm text-muted">Scan with any UPI app · Demo QR, not payable</p>
      </div>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input
          label="UPI ID"
          placeholder="yourname@okbank"
          autoComplete="off"
          leftIcon={<Smartphone className="h-4 w-4" />}
          value={upi}
          onChange={(e) => {
            setUpi(e.target.value);
            setError(undefined);
          }}
          error={error}
          hint="You’ll get a collect request in your UPI app."
        />
        <Button type="submit" size="lg" fullWidth>
          Pay {formatPrice(amount)}
        </Button>
      </form>
    </div>
  );
}
