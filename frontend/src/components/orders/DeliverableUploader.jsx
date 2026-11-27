import { useRef, useState } from 'react';
import { FileUp, Paperclip } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Textarea } from '../common/UI.jsx';
import { DELIVERABLE_ACCEPT, validateDeliverableUpload } from '../../utils/uploadValidation.js';

export default function DeliverableUploader({ onSubmit, loading }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const submit = (event) => {
    event.preventDefault();
    if (file) onSubmit(file, note);
  };
  return <form className="space-y-4" onSubmit={submit}>
    <button type="button" onClick={() => inputRef.current?.click()} className="flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-line bg-paper px-5 py-8 text-center transition hover:border-brand/50">
      <FileUp className="text-brand" size={24} /><span className="mt-2 font-semibold">{file ? file.name : 'Choose your final deliverable'}</span><span className="mt-1 text-xs text-muted">PDF, ZIP, DOCX, image, text · up to 25 MB</span>
    </button>
    <input ref={inputRef} type="file" accept={DELIVERABLE_ACCEPT} className="hidden" onChange={(event) => { const selected = event.target.files?.[0]; const error = selected ? validateDeliverableUpload(selected) : ''; if (error) { toast.error(error); event.target.value = ''; return; } setFile(selected || null); }} />
    <Textarea label="Delivery note (optional)" rows={3} maxLength={2000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Share a quick summary of what’s included." />
    <Button type="submit" disabled={!file} loading={loading}><Paperclip size={15} />Submit delivery</Button>
  </form>;
}
