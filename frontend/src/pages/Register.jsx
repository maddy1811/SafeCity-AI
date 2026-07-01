import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Eye, EyeOff, Zap, ArrowRight, Globe2, CheckCircle } from 'lucide-react';
import api from '../services/api';

const perks = ['Real-time safety alerts', 'AI risk analysis', 'Emergency SOS access', 'Community reporting'];

const ROLE_MAP = {
  'Citizen': 'citizen',
  'City Official': 'city_official',
  'Emergency Responder': 'emergency_responder',
};

export default function Register() {
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', password: '', city: '', role: 'citizen' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
      return;
    }
    setError('');
    try {
      setLoading(true);
      const response = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        city: form.city,
        role: form.role,
      });
      const { access_token, user } = response.data.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.detail || err.response?.data?.message || 'Registration failed. Please try again.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = form.password.length;

  return (
    <div className="min-h-screen bg-[#020408] flex items-center justify-center relative px-4 py-12">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-accent opacity-[0.04] rounded-full blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric to-cyan-neon flex items-center justify-center glow-blue">
              <Shield size={20} className="text-white" />
            </div>
            <span className="font-bold text-white">SafeCity <span className="text-electric">AI</span></span>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Join SafeCity AI</h1>
          <p className="text-slate-400 text-sm">Protecting cities, one report at a time</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2].map(s => (
            <div key={s} className="flex-1 flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${s <= step ? 'bg-electric text-white' : 'bg-[rgba(14,165,233,0.1)] text-slate-500'}`}>
                {s < step ? <CheckCircle size={12} /> : s}
              </div>
              {s < 2 && <div className={`flex-1 h-0.5 transition-all ${s < step ? 'bg-electric' : 'bg-[rgba(14,165,233,0.1)]'}`} />}
            </div>
          ))}
        </div>

        <div className="card p-7 glow-blue">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.2)] text-danger text-sm">
              {error}
            </div>
          )}

          {step === 1 && (
            <>
              <div className="grid grid-cols-2 gap-3 mb-6">
                <motion.button type="button" whileHover={{ y: -1 }} className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.06)] transition-all text-sm text-slate-300">
                  <Globe2 size={14} className="text-blue-400" /> Google
                </motion.button>
                <motion.button type="button" whileHover={{ y: -1 }} className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.06)] transition-all text-sm text-slate-300">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
                  GitHub
                </motion.button>
              </div>
              <div className="relative flex items-center gap-3 mb-6">
                <div className="flex-1 h-px bg-[rgba(14,165,233,0.1)]" />
                <span className="text-slate-600 text-xs">or with email</span>
                <div className="flex-1 h-px bg-[rgba(14,165,233,0.1)]" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 1 ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Full name</label>
                  <input className="input-field" placeholder="Alex Johnson" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required autoComplete="name" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Email address</label>
                  <input type="email" className="input-field" placeholder="alex@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required autoComplete="email" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Password <span className="text-slate-600">(min 8 chars, include a number)</span></label>
                  <div className="relative">
                    <input type={showPw ? 'text' : 'password'} className="input-field pr-10" placeholder="Min. 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required autoComplete="new-password" />
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                      {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {form.password && (
                    <div className="mt-2 flex gap-1">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${passwordStrength >= i * 2 ? (i <= 2 ? 'bg-warning' : 'bg-success') : 'bg-[rgba(255,255,255,0.1)]'}`} />
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Your city</label>
                  <input className="input-field" placeholder="e.g. New York, Mumbai, London" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Account type</label>
                  <div className="space-y-2">
                    {Object.keys(ROLE_MAP).map(type => (
                      <label key={type} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${form.role === ROLE_MAP[type] ? 'border-[rgba(14,165,233,0.4)] bg-[rgba(14,165,233,0.05)]' : 'border-[rgba(14,165,233,0.15)] hover:border-[rgba(14,165,233,0.3)]'}`}>
                        <input
                          type="radio"
                          name="role"
                          value={ROLE_MAP[type]}
                          checked={form.role === ROLE_MAP[type]}
                          onChange={e => setForm({ ...form, role: e.target.value })}
                          className="text-electric"
                        />
                        <span className="text-slate-300 text-sm">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[rgba(14,165,233,0.05)] border border-[rgba(14,165,233,0.15)]">
                  <p className="text-xs text-slate-400 mb-2 font-medium">You'll get access to:</p>
                  <div className="space-y-1.5">
                    {perks.map(p => (
                      <div key={p} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle size={11} className="text-success flex-shrink-0" />
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
            >
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  <Zap size={14} />
                  {step === 1 ? 'Continue' : 'Create Account'}
                  <ArrowRight size={14} />
                </>
              )}
            </motion.button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-electric hover:text-cyan-400 font-medium transition-colors">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
