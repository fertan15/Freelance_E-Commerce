import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { proposalSchema } from '../../validations/job.schema.js';
import { Button, Input, Modal, Textarea } from '../common/UI.jsx';

export default function ProposalModal({ open, onClose, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(proposalSchema), defaultValues: { deliveryDays: 7 } });
  return <Modal open={open} onClose={onClose} title="Send a proposal">
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <Textarea label="Your cover letter" placeholder="Tell the client how you’ll approach this project…" rows={5} error={errors.coverLetter?.message} {...register('coverLetter')} />
      <div className="grid grid-cols-2 gap-3"><Input label="Your price (USD)" type="number" min="1" step="1" error={errors.proposedPrice?.message} {...register('proposedPrice')} /><Input label="Delivery days" type="number" min="1" error={errors.deliveryDays?.message} {...register('deliveryDays')} /></div>
      <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={loading}>Submit proposal</Button></div>
    </form>
  </Modal>;
}
