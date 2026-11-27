import { Check } from 'lucide-react';

const steps = ['PENDING', 'IN_PROGRESS', 'DELIVERED', 'COMPLETED'];

export default function OrderStatusStepper({ status }) {
  const cancelled = status === 'CANCELLED';
  const current = steps.indexOf(status);
  return <div className="flex w-full items-start">
    {steps.map((step, index) => {
      const done = !cancelled && current >= index;
      return <div className={`relative flex flex-1 flex-col items-center text-center ${index < steps.length - 1 ? 'after:absolute after:left-1/2 after:top-4 after:h-px after:w-full after:bg-line' : ''}`} key={step}>
        <span className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${done ? 'bg-brand text-white' : 'bg-slate-100 text-slate-400'}`}>{done && current > index ? <Check size={15} /> : index + 1}</span>
        <span className={`mt-2 text-[.62rem] font-bold sm:text-xs ${done ? 'text-brand' : 'text-muted'}`}>{step.replace('_', ' ')}</span>
      </div>;
    })}
    {cancelled && <span className="ml-2 self-center rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">CANCELLED</span>}
  </div>;
}
