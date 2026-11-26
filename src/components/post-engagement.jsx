import { useEffect, useState } from 'react';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';

export default function PostEngagement({ postType, postId, referrer = '/' }) {
  const { user } = useAuth();
  const [data, setData] = useState({ likes: 0, comments: 0, liked: false });
  const [comments, setComments] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    try {
      const result = await api(`/api/social/engagement?postType=${postType}&postIds=${encodeURIComponent(postId)}`);
      setData(result.counts?.[postId] || { likes: 0, comments: 0, liked: false });
      setComments(result.comments?.[postId] || []);
    } catch {
      // Engagement is supplementary; keep the post visible if it cannot load.
    }
  }

  useEffect(() => {
    load();
  }, [postType, postId, user?.id]);

  async function toggleLike() {
    if (!user) return;
    setBusy(true);
    try {
      const result = await api(`/api/social/${postType}/${postId}/like`, { method: 'POST', body: { referrer } });
      setData((current) => ({ ...current, likes: result.likes, liked: result.liked }));
    } catch (err) {
      setError(err.message || 'Unable to update like');
    } finally {
      setBusy(false);
    }
  }

  async function addComment(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    setBusy(true);
    setError('');
    try {
      await api(`/api/social/${postType}/${postId}/comments`, {
        method: 'POST',
        body: { body: draft.trim(), referrer },
      });
      setDraft('');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to add comment');
    } finally {
      setBusy(false);
    }
  }

  async function deleteComment(commentId) {
    setBusy(true);
    try {
      await api(`/api/social/comments/${commentId}?referrer=${encodeURIComponent(referrer)}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message || 'Unable to delete comment');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="post-engagement">
      <div className="post-engagement-row">
        <button
          type="button"
          onClick={toggleLike}
          disabled={!user || busy}
          className={`post-like-button ${data.liked ? 'liked' : ''}`}
          aria-label={data.liked ? 'Unlike' : 'Like'}
        >
          <Heart size={15} fill={data.liked ? 'currentColor' : 'none'} />
          <span>{data.likes}</span>
        </button>
        <span className="post-comment-count"><MessageCircle size={15} />{comments.length} comment{comments.length === 1 ? '' : 's'}</span>
      </div>
      {error && <div className="chat-error">{error}</div>}
      {comments.length > 0 && (
        <div className="post-comments">
          {comments.map((comment) => (
            <div key={comment.id} className="post-comment">
              <div className="post-comment-head">
                <strong>{comment.mine ? 'You' : comment.name}</strong>
                <span className="post-comment-time">{new Date(comment.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}</span>
                {comment.mine && (
                  <button type="button" className="post-comment-delete" onClick={() => deleteComment(comment.id)} aria-label="Delete comment">
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
              <p>{comment.body}</p>
            </div>
          ))}
        </div>
      )}
      {user ? (
        <form onSubmit={addComment} className="post-comment-form">
          <input name="body" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a comment..." maxLength={1000} required aria-label="Add a comment" />
          <button type="submit" disabled={busy}>Comment</button>
        </form>
      ) : (
        <p className="post-engagement-note">Likes and comments need a real account — sign in to join in.</p>
      )}
    </div>
  );
}
