import { useCallback, useEffect, useState } from "react";
import { Star, Send } from "lucide-react";
import ProfilePageFrame, { EmptyProfileState } from "./ProfilePageFrame";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const token = () => localStorage.getItem("skillswapToken") || sessionStorage.getItem("skillswapToken");

function StarRating({ value, onChange, label }) {
  return <div role="radiogroup" aria-label={label} className="flex items-center gap-1">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" role="radio" aria-checked={value === star} aria-label={`${star} ${star === 1 ? "star" : "stars"}`} onClick={() => onChange(star)} className={`rounded p-1 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#454CE5] ${star <= value ? "text-[#F4A35F]" : "text-[#C9CBDA]"}`}><Star size={23} fill={star <= value ? "currentColor" : "none"} /></button>)}</div>;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [pending, setPending] = useState([]);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const headers = { Authorization: `Bearer ${token()}` };
      const listResponse = await fetch(`${API_BASE_URL}/api/exchanges`, { headers });
      const listData = await listResponse.json().catch(() => ({}));
      if (!listResponse.ok) throw new Error(listData.message || "Could not load exchanges.");
      const completed = (listData.exchanges || []).filter((exchange) => exchange.status === "completed");
      const details = await Promise.all(completed.map(async (exchange) => {
        const response = await fetch(`${API_BASE_URL}/api/exchanges/${exchange._id || exchange.id}`, { headers });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Could not load exchange reviews.");
        return { exchange, feedback: result.feedback || [] };
      }));
      const ownId = String(JSON.parse(localStorage.getItem("skillswapUser") || sessionStorage.getItem("skillswapUser") || "{}")?.id || "");
      const allReviews = details.flatMap(({ exchange, feedback }) => feedback.filter((item) => String(item.reviewedUser?._id || item.reviewedUser?.id || item.reviewedUser) === ownId).map((item) => ({ ...item, exchange })));
      const canReview = details.filter(({ exchange, feedback }) => !feedback.some((item) => String(item.reviewer?._id || item.reviewer?.id || item.reviewer) === ownId));
      setReviews(allReviews);
      setPending(canReview);
    } catch (loadError) {
      setError(loadError.message || "Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadReviews(); }, [loadReviews]);

  async function submitReview(event, exchange) {
    event.preventDefault();
    const id = exchange._id || exchange.id;
    if (!ratings[id]) {
      setError("Choose a star rating before submitting.");
      return;
    }
    setSaving(id);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/exchanges/${id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ rating: ratings[id], comment: comments[id] || "" }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not submit your review.");
      await loadReviews();
    } catch (submitError) {
      setError(submitError.message || "Could not submit your review.");
    } finally {
      setSaving("");
    }
  }

  return <ProfilePageFrame title="Reviews" description="Rate members after completed skill exchanges and see feedback people have shared with you." icon={Star}>
    {error && <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {loading ? <EmptyProfileState>Loading your reviews...</EmptyProfileState> : <div className="space-y-6">
      <section><h2 className="mb-3 text-lg font-bold text-[#29264A]">Rate your exchange partners</h2>{pending.length ? <div className="grid gap-4 md:grid-cols-2">{pending.map(({ exchange }) => {
        const id = exchange._id || exchange.id;
        const other = String(exchange.requester?._id || exchange.requester?.id || exchange.requester) === String(JSON.parse(localStorage.getItem("skillswapUser") || sessionStorage.getItem("skillswapUser") || "{}")?.id || "") ? exchange.receiver : exchange.requester;
        return <form key={id} onSubmit={(event) => submitReview(event, exchange)} className="rounded-2xl border border-[#E3E5F2] bg-white p-5 shadow-sm"><h3 className="font-semibold text-[#29264A]">How was your exchange with {other?.name || "your partner"}?</h3><p className="mt-1 text-xs text-[#72758C]">{exchange.skillOffered} for {exchange.skillWanted}</p><div className="mt-3"><StarRating value={ratings[id] || 0} onChange={(value) => setRatings((current) => ({ ...current, [id]: value }))} label={`Rate ${other?.name || "your partner"}`} /></div><label className="mt-3 block text-xs font-semibold text-[#72758C]">Comment (optional)<textarea value={comments[id] || ""} onChange={(event) => setComments((current) => ({ ...current, [id]: event.target.value }))} maxLength={1500} rows={3} placeholder="Share a helpful note about your experience" className="mt-1 w-full resize-y rounded-lg border border-[#DDE0EF] px-3 py-2.5 text-sm text-[#29264A]" /></label><button disabled={saving === id} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#454CE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#373EC9] disabled:opacity-60"><Send size={14} />{saving === id ? "Submitting..." : "Submit rating"}</button></form>;
      })}</div> : <EmptyProfileState>No completed exchanges are waiting for a rating.</EmptyProfileState>}</section>
      <section><h2 className="mb-3 text-lg font-bold text-[#29264A]">Feedback received</h2>{reviews.length ? <div className="space-y-3">{reviews.map((review) => <article key={review._id || `${review.exchange._id}-${review.reviewer}`} className="rounded-xl border border-[#E3E5F2] bg-[#F7F7FF] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-[#29264A]">{review.reviewer?.name || "SkillSwap member"}</p><div className="flex items-center gap-0.5 text-[#F4A35F]" aria-label={`${review.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={15} fill={star <= review.rating ? "currentColor" : "none"} className={star <= review.rating ? "" : "text-[#C9CBDA]"} />)}</div></div>{review.comment && <p className="mt-2 text-sm leading-6 text-[#5F6278]">{review.comment}</p>}<p className="mt-2 text-xs text-[#9295A8]">{review.exchange.skillOffered} for {review.exchange.skillWanted}</p></article>)}</div> : <EmptyProfileState>No reviews yet. Reviews show here after completed exchanges.</EmptyProfileState>}</section>
    </div>}
  </ProfilePageFrame>;
}
