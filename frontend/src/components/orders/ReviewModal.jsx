import { useState } from 'react';
import { Star } from 'lucide-react';
import { Button, Modal, Textarea } from '../common/UI.jsx';

export default function ReviewModal({ open, onClose, onSubmit, loading }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    if (comment.trim().length < 3) return;
    try {
      await onSubmit({ rating, comment: comment.trim() });
      setRating(5);
      setComment('');
      onClose();
    } catch { /* Mutation feedback is shown by the order hook. */ }
  };
  return <Modal open={open} onClose={onClose} title="Leave a review">
    <form onSubmit={submit} className="space-y-5">
      <div><p className="field-label">How was the experience?</p><div className="flex gap-2">{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} onClick={() => setRating(value)} aria-label={`${value} stars`}><Star size={30} fill={value <= rating ? '#e7a64b' : 'transparent'} stroke={value <= rating ? '#e7a64b' : '#b5c0b9'} /></button>)}</div></div>
      <Textarea label="Your feedback" rows={4} minLength={3} maxLength={2000} value={comment} onChange={(event) => setComment(event.target.value)} required placeholder="What did you appreciate about working together?" />
      <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" disabled={comment.trim().length < 3} loading={loading}>Publish review</Button></div>
    </form>
  </Modal>;
}
