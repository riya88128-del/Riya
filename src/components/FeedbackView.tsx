import React, { useState, useEffect } from 'react';
import { 
  Users, Star, Send, CheckCircle2, HelpCircle, Sparkles, 
  MessageSquare, Loader2, ShieldCheck, ArrowLeft, Lock 
} from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectFeedback } from '../types';

const FEATURED_TESTIMONIALS = [
  {
    id: 'feat_1',
    fullName: 'Anish Adhikari',
    company: 'Adhikari Corp',
    service: 'Business Automation Solutions',
    budget: 4500,
    rating: 5,
    comment: 'Sarah engineered our automated inventory list perfectly within a modest budget. She kept the lines of communication transparent and finished ahead of our deadline.',
    createdAt: '2026-05-10T14:30:00Z'
  },
  {
    id: 'feat_2',
    fullName: 'Deepa Shrestha',
    company: 'Sunderland Tech Labs',
    service: 'Data Analytics & Computing Pipelines',
    budget: 18500,
    rating: 5,
    comment: 'Marcus developed an incredibly secure database platform for our office operations. The budget alignment was highly precise and the security audit gave our clients peace of mind.',
    createdAt: '2026-06-12T09:15:00Z'
  },
  {
    id: 'feat_3',
    fullName: 'Alexander Frost',
    company: 'Cyberdyne Systems',
    service: 'Enterprise Smart Infrastructure',
    budget: 45000,
    rating: 5,
    comment: 'The custom automation pipelines integrated by Evelyn Carter exceeded all performance metrics. A flawless transition with stellar security controls.',
    createdAt: '2026-06-25T11:20:00Z'
  }
];

export default function FeedbackView() {
  const [feedbacks, setFeedbacks] = useState<ProjectFeedback[]>([]);
  const [loadingFeedbacks, setLoadingFeedbacks] = useState<boolean>(true);

  // Verification & Form States
  const [verificationCodeInput, setVerificationCodeInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifiedData, setVerifiedData] = useState<{
    fullName: string;
    email: string;
    company: string;
    service: string;
    budget: string | number;
    customerId: string;
    existingFeedback: ProjectFeedback | null;
  } | null>(null);

  // Input states
  const [rating, setRating] = useState<number>(5);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  
  // Submit actions
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    fetchApprovedFeedbacks();
  }, []);

  const fetchApprovedFeedbacks = () => {
    setLoadingFeedbacks(true);
    fetch('/api/feedbacks')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to retrieve feedback history');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          // Double safeguard that we display only Approved or Reviewed feedbacks publicly
          const approved = data.filter((f: any) => f.status === 'Approved' || f.status === 'Reviewed');
          setFeedbacks(approved);
        }
      })
      .catch((err) => {
        console.error('Error fetching feedbacks:', err);
      })
      .finally(() => {
        setLoadingFeedbacks(false);
      });
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCodeInput.trim()) {
      setVerifyError('Please enter a verification code.');
      return;
    }

    setVerifying(true);
    setVerifyError(null);

    fetch(`/api/feedbacks/verify?code=${encodeURIComponent(verificationCodeInput.trim())}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Invalid verification code. Please enter a valid code or contact AI-Solutions Support.');
        }
        return res.json();
      })
      .then((data) => {
        setVerifiedData(data);
        if (data.existingFeedback) {
          setRating(data.existingFeedback.rating || 5);
          setComment(data.existingFeedback.comment || data.existingFeedback.feedbackText || '');
        } else {
          setRating(5);
          setComment('');
        }
        setVerifyError(null);
      })
      .catch((err) => {
        setVerifyError(err.message || 'Invalid verification code. Please enter a valid code or contact AI-Solutions Support.');
        setVerifiedData(null);
      })
      .finally(() => {
        setVerifying(false);
      });
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setSubmitError('Please enter your feedback comments.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    fetch('/api/feedbacks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        verificationCode: verificationCodeInput.trim(),
        rating,
        comment: comment.trim()
      })
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to submit feedback.');
        }
        return res.json();
      })
      .then(() => {
        setSubmitSuccess('Thank you for your feedback. Your review has been submitted successfully and is awaiting administrator approval.');
        setComment('');
        setRating(5);
        setVerificationCodeInput('');
        setVerifiedData(null);
        fetchApprovedFeedbacks(); // Refresh public reviews stream
      })
      .catch((err) => {
        setSubmitError(err.message || 'Something went wrong while submitting your feedback.');
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <div className="space-y-16 py-12 text-left font-sans animate-in fade-in duration-300 bg-slate-50 min-h-screen">
      
      {/* SECTION 1: ELEGANT HEADER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-10 sm:p-14 relative overflow-hidden shadow-2xl border border-slate-800/80">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-sky-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
          <div className="absolute bottom-0 left-10 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none"></div>

          <div className="relative z-10 max-w-3xl space-y-5">
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-sky-500/15 to-indigo-500/15 text-sky-400 font-mono text-[10px] uppercase font-bold tracking-widest py-1.5 px-4 rounded-full border border-sky-500/20">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>Verified Customer Feedback</span>
            </div>
            <h1 className="font-display font-black text-4xl sm:text-5xl tracking-tight leading-tight">
              Customer Experience <br />
              <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-teal-300 bg-clip-text text-transparent">
                &amp; Service Verification
              </span>
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl font-sans font-medium">
              We hold our software developments and cloud implementations to supreme standards. Enter your official verification code to review your service contract, rate your expert consultant, and log feedback directly to our administrators.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: VERIFICATION PANEL & FORM */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Success Alert Banner */}
        {submitSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-start space-x-3 shadow-xs"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm text-emerald-900">Feedback Submitted Successfully</h4>
              <p className="text-xs text-emerald-700 mt-1 font-medium">{submitSuccess}</p>
              <button 
                onClick={() => setSubmitSuccess(null)}
                className="text-[11px] font-bold text-emerald-800 underline mt-2 hover:text-emerald-950 transition block cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 1: VERIFICATION PAGE */}
        {verifiedData === null ? (
          <div className="bg-white border border-slate-200 p-8 sm:p-10 rounded-3xl shadow-sm space-y-6">
            <div className="text-center space-y-3 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto text-indigo-600">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-slate-900 font-display font-bold text-xl">
                Verify Your Service Registration
              </h2>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Only verified customers who have registered for an AI-Solutions service can submit feedback. Please enter your verification code to continue.
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                  Verification Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. VER-2026-000001"
                  value={verificationCodeInput}
                  onChange={(e) => {
                    setVerificationCodeInput(e.target.value);
                    setVerifyError(null);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition font-mono uppercase"
                  disabled={verifying}
                />
              </div>

              {verifyError && (
                <div className="p-3.5 bg-rose-50 border border-rose-150 text-rose-700 text-xs rounded-xl font-medium leading-relaxed">
                  {verifyError}
                </div>
              )}

              <button
                type="submit"
                disabled={verifying}
                className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition flex items-center justify-center space-x-2 text-sm shadow-xs cursor-pointer disabled:opacity-75"
              >
                {verifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Code...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Registration</span>
                  </>
                )}
              </button>
            </form>

            <div className="flex items-center justify-center space-x-2 text-[11px] text-slate-400 font-mono pt-2">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Check your service registration receipt email for the code.</span>
            </div>
          </div>
        ) : (
          
          /* STEP 2: VERIFIED SUBMISSION FORM */
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-slate-200 p-8 sm:p-10 rounded-3xl shadow-sm space-y-6"
          >
            {/* Header / Go back */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div className="space-y-1">
                <h3 className="text-slate-900 font-display font-bold text-lg">
                  Submit Service Feedback
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Please rate and comment on your project deliverable below.
                </p>
              </div>
              <button
                onClick={() => {
                  setVerifiedData(null);
                  setSubmitError(null);
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Verify Another</span>
              </button>
            </div>

            {/* Read-only Verified Profile Box */}
            <div className="bg-gradient-to-br from-indigo-900 to-slate-950 p-6 rounded-2xl text-white space-y-4 border border-indigo-950 shadow-xs relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-24 h-24 bg-white/5 rounded-full blur-xl pointer-events-none"></div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-[10px] font-mono font-bold text-indigo-300 uppercase tracking-widest flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Verified Customer Profile</span>
                </span>
                <span className="text-[9px] font-mono bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded-full">
                  Verified Code: {verificationCodeInput.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                <div className="space-y-1">
                  <span className="text-slate-400 block text-[10px] font-medium uppercase tracking-wider">Customer Name</span>
                  <span className="font-semibold text-white text-sm">{verifiedData.fullName}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 block text-[10px] font-medium uppercase tracking-wider">Corporate Email</span>
                  <span className="font-semibold text-white text-sm">{verifiedData.email}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 block text-[10px] font-medium uppercase tracking-wider">Company Affiliation</span>
                  <span className="font-semibold text-white text-sm">{verifiedData.company}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 block text-[10px] font-medium uppercase tracking-wider">Registered Service &amp; Budget</span>
                  <span className="font-semibold text-sky-300 text-sm">
                    {verifiedData.service} (${Number(verifiedData.budget).toLocaleString()})
                  </span>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSubmitFeedback} className="space-y-5">
              
              {/* Rating input */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                  Service Deliverable Rating
                </label>
                <div className="flex items-center space-x-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center space-x-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoveredStar(star)}
                        onMouseLeave={() => setHoveredStar(null)}
                        className="p-1 focus:outline-none transition-transform active:scale-95 cursor-pointer"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            star <= (hoveredStar ?? rating)
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-500 ml-3">
                    {rating === 5 && 'Excellent Outstanding Implementation'}
                    {rating === 4 && 'Very Satisfactory Delivery'}
                    {rating === 3 && 'Aligned with Standards'}
                    {rating === 2 && 'Minor Deliverable Improvements Needed'}
                    {rating === 1 && 'Critical Re-alignment Required'}
                  </span>
                </div>
              </div>

              {/* Comment Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                  Feedback Comments
                </label>
                <textarea
                  rows={4}
                  placeholder="Tell us about your experience collaborating with AI-Solutions. Detail your project deliverables, budget precision, and support team alignments..."
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    setSubmitError(null);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl p-4 text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none transition resize-none leading-relaxed"
                />
              </div>

              {submitError && (
                <div className="p-3.5 bg-rose-50 border border-rose-150 text-rose-700 text-xs rounded-xl font-medium">
                  {submitError}
                </div>
              )}

              {verifiedData.existingFeedback && (
                <p className="text-[11px] text-amber-600 font-mono font-medium">
                  * Code matches an existing feedback review. Submitting again will update your prior rating and comment text, sending it for admin review.
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition flex items-center justify-center space-x-2 text-sm shadow-xs cursor-pointer disabled:opacity-75"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Review...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Feedback Review</span>
                  </>
                )}
              </button>

            </form>
          </motion.div>
        )}

      </section>

      {/* SECTION 3: FEATURED CLIENT TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200/80 pt-16">
        <div className="text-center space-y-2 mb-10">
          <h2 className="text-slate-900 font-display font-black text-2xl sm:text-3xl tracking-tight">
            Featured Client Testimonials
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto font-medium">
            Explore verified success stories from our enterprise collaboration partners in the tech sector.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURED_TESTIMONIALS.map((test) => (
            <div 
              key={test.id}
              className="bg-white border border-slate-200/80 hover:border-indigo-200/80 hover:shadow-lg rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5 transition duration-200 relative"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star 
                        key={i} 
                        className="w-4 h-4 fill-amber-400 text-amber-500" 
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
                    ${test.budget.toLocaleString()} Contract
                  </span>
                </div>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed italic text-left">
                  "{test.comment}"
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 text-left space-y-1.5">
                <div>
                  <span className="text-[8px] uppercase font-mono text-slate-400 block tracking-wider">Project Deliverable</span>
                  <span className="text-xs font-sans font-bold text-slate-800 truncate block">{test.service}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[8px] uppercase font-mono text-slate-400 block tracking-wider">Client partner</span>
                    <span className="text-[11px] font-semibold text-slate-700">{test.fullName}</span>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{test.company}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: VERIFIED CUSTOMER REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200/80 pt-16">
        <div className="text-center space-y-2 mb-10">
          <h2 className="text-slate-900 font-display font-black text-2xl sm:text-3xl tracking-tight">
            Verified Customer Reviews
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto font-medium">
            Real-time reviews posted by our verified customers, approved by AI-Solutions administrators.
          </p>
        </div>

        {loadingFeedbacks ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <Loader2 className="w-8 h-8 text-indigo-650 animate-spin" />
            <p className="text-xs text-slate-400 font-mono">Syncing approved client registries...</p>
          </div>
        ) : feedbacks.length === 0 ? (
          <div className="bg-slate-100 border border-slate-200 p-12 rounded-3xl text-center max-w-lg mx-auto space-y-3">
            <MessageSquare className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="font-sans font-bold text-slate-800 text-sm">No Customer Reviews Logged Yet</h3>
            <p className="text-slate-500 text-xs leading-relaxed font-medium">
              Only administrator-approved verified customer feedback will appear in this real-time stream. Register your service or log in to submit reviews.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {feedbacks.map((fb) => (
              <div 
                key={fb.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between space-y-5 transition duration-200"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-3.5 h-3.5 ${
                            i < fb.rating 
                              ? 'fill-amber-450 text-amber-500' 
                              : 'text-slate-200'
                          }`} 
                        />
                      ))}
                    </div>
                    {/* Badge: ✔ Verified Customer */}
                    <span className="inline-flex items-center space-x-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold py-1 px-2.5 rounded-full border border-emerald-100 shadow-2xs font-sans">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 fill-emerald-100" />
                      <span>Verified Customer</span>
                    </span>
                  </div>

                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed italic text-left">
                    "{fb.comment || fb.feedbackText}"
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 text-left space-y-1.5">
                  <div>
                    <span className="text-[8px] uppercase font-mono text-slate-400 block tracking-wider">Project Deliverable</span>
                    <span className="text-xs font-sans font-bold text-slate-800 truncate block">{fb.service || fb.projectScope}</span>
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="text-[8px] uppercase font-mono text-slate-400 block tracking-wider">Customer</span>
                      <span className="text-[11px] font-semibold text-slate-700 block">{fb.fullName || fb.userName}</span>
                      <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">{fb.company}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[8px] uppercase font-mono text-slate-400 block tracking-wider">Submitted</span>
                      <span className="text-[10px] font-mono text-slate-500 font-medium">
                        {fb.createdAt ? new Date(fb.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
