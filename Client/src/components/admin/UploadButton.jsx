import { useState } from 'react';
import { getAdminUploadSignature } from '../../lib/api.js';

const LIMIT_MB = { image: 10, video: 100, pdf: 10 };
const ACCEPT = { image: 'image/*', video: 'video/*', pdf: 'application/pdf' };

export default function UploadButton({ kind, label, onDone }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const pick = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > LIMIT_MB[kind] * 1024 * 1024) {
      setMessage(`Too large. Limit is ${LIMIT_MB[kind]} MB. Compress it first.`);
      return;
    }

    setBusy(true);
    setMessage('Uploading… keep this page open.');
    try {
      const signature = await getAdminUploadSignature();
      const body = new FormData();
      body.append('file', file);
      body.append('api_key', signature.api_key);
      body.append('timestamp', signature.timestamp);
      body.append('signature', signature.signature);
      body.append('folder', signature.folder);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${signature.cloud_name}/auto/upload`,
        { method: 'POST', body },
      );
      const asset = await response.json();
      if (!response.ok) throw new Error(asset.error?.message || 'Upload failed');

      onDone({
        url: asset.secure_url,
        public_id: asset.public_id,
        resource_type: asset.resource_type,
      });
      setMessage('Uploaded. Press Save to keep it.');
    } catch (error) {
      setMessage(error.message || 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <span>
      <label className="btn">
        {busy ? 'Uploading…' : label}
        <input
          type="file"
          accept={ACCEPT[kind]}
          onChange={pick}
          disabled={busy}
          hidden
        />
      </label>{' '}
      <span className="muted" role="status">{message}</span>
    </span>
  );
}
