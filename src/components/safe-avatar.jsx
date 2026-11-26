import { useState } from 'react';

export default function SafeAvatar({ src, alt = '', initials, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span className={className}>{initials}</span>;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
}
