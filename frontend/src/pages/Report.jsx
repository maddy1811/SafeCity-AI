import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Camera, Brain, CheckCircle, ChevronRight, ChevronLeft,
  AlertTriangle, AlertCircle, Info, Upload, Loader, Zap,
} from 'lucide-react';
import { createIncident } from '../services/incidentService';
import AppLayout from '../components/layout/AppLayout';
import ReportMap from '../components/map/ReportMap';

const STEPS = ['Details', 'Location', 'Evidence', 'Review'];

const categories = [
  { id: 'theft', label: 'Theft / Robbery', icon: '🔓', color: 'danger' },
  { id: 'traffic', label: 'Traffic Accident', icon: '🚗', color: 'warning' },
  { id: 'suspicious', label: 'Suspicious Activity', icon: '👁️', color: 'purple' },
  { id: 'vandalism', label: 'Vandalism', icon: '🎨', color: 'electric' },
  { id: 'assault', label: 'Assault / Violence', icon: '⚠️', color: 'danger' },
  { id: 'fire', label: 'Fire / Hazard', icon: '🔥', color: 'warning' },
  { id: 'medical', label: 'Medical Emergency', icon: '🏥', color: 'success' },
  { id: 'other', label: 'Other', icon: '📋', color: 'electric' },
];

const severities = [
  { id: 'critical', label: 'Critical', desc: 'Immediate danger to life', icon: AlertCircle, cls: 'severity-critical' },
  { id: 'high', label: 'High', desc: 'Serious risk to safety', icon: AlertTriangle, cls: 'severity-high' },
  { id: 'medium', label: 'Medium', desc: 'Moderate concern', icon: Info, cls: 'severity-medium' },
  { id: 'low', label: 'Low', desc: 'Minor issue', icon: CheckCircle, cls: 'severity-low' },
];

const colorMap = {
  danger: 'border-[rgba(239,68,68,0.3)] bg-[rgba(239,68,68,0.06)] text-danger',
  warning: 'border-[rgba(245,158,11,0.3)] bg-[rgba(245,158,11,0.06)] text-yellow-400',
  purple: 'border-[rgba(168,85,247,0.3)] bg-[rgba(168,85,247,0.06)] text-purple-400',
  electric: 'border-[rgba(14,165,233,0.3)] bg-[rgba(14,165,233,0.06)] text-electric',
  success: 'border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.06)] text-success',
};

function StepDetails({ form, setForm }) {
  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Incident Title</label>
        <input
          className="input-field mb-4"
          placeholder="e.g. Road Accident on MG Road"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <label className="block text-sm font-medium text-slate-300 mb-2">Category</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {categories.map(cat => (
            <motion.button
              key={cat.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setForm({ ...form, category: cat.id })}
              className={`p-3 rounded-xl border text-left transition-all text-sm ${form.category === cat.id
                ? colorMap[cat.color]
                : 'border-[rgba(14,165,233,0.12)] hover:border-[rgba(14,165,233,0.25)] text-slate-400 hover:text-slate-300'
              }`}
            >
              <div className="text-xl mb-1">{cat.icon}</div>
              <div className="font-medium text-xs leading-snug">{cat.label}</div>
            </motion.button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-3">Severity</label>
        <div className="grid grid-cols-2 gap-2">
          {severities.map(s => {
            const Icon = s.icon;
            return (
              <motion.button
                key={s.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setForm({ ...form, severity: s.id })}
                className={`p-3 rounded-xl border text-left transition-all ${form.severity === s.id ? s.cls : 'border-[rgba(14,165,233,0.12)] hover:border-[rgba(14,165,233,0.25)]'}`}
              >
                <div className="flex items-center gap-2 mb-0.5">
                  <Icon size={13} />
                  <span className="font-semibold text-xs">{s.label}</span>
                </div>
                <p className="text-[11px] opacity-70">{s.desc}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
        <textarea
          className="input-field resize-none"
          rows={4}
          placeholder="Describe what you observed in detail…"
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
        />
        <div className="flex justify-end mt-1">
          <span className="text-slate-600 text-xs">{form.description.length} / 2000</span>
        </div>
      </div>
    </div>
  );
}

function StepLocation({ form, setForm }) {
  // marker state is derived from form coordinates for consistency
  const marker = { lat: form.latitude, lng: form.longitude };

  const setMarker = (newMarker) => {
    setForm({ ...form, latitude: newMarker.lat, longitude: newMarker.lng });
  };

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Address / Location</label>
        <div className="relative">
          <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-electric" />
          <input
            className="input-field pl-9"
            placeholder="Enter address or use GPS below"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>
      </div>

      <ReportMap marker={marker} setMarker={setMarker} />

      <button
        type="button"
        className="btn-ghost w-full flex items-center justify-center gap-2"
        onClick={() => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const lat = position.coords.latitude;
              const lng = position.coords.longitude;
              setForm({ ...form, latitude: lat, longitude: lng });
            },
            (error) => {
              alert('Could not get location: ' + error.message);
            }
          );
        }}
      >
        <MapPin size={14} />
        Use My Current Location
      </button>

      {form.latitude && form.longitude && (
        <p className="text-slate-500 text-xs text-center">
          📍 {form.latitude.toFixed(5)}, {form.longitude.toFixed(5)}
        </p>
      )}
    </div>
  );
}

function StepEvidence({ form, setForm }) {
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  return (
    <div className="space-y-5">
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => {
          e.preventDefault();
          setDragging(false);
          const files = Array.from(e.dataTransfer.files);
          setForm({ ...form, files });
        }}
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer ${dragging ? 'border-electric bg-[rgba(14,165,233,0.08)]' : 'border-[rgba(14,165,233,0.2)] hover:border-[rgba(14,165,233,0.4)]'}`}
      >
        <Camera size={28} className="text-slate-600 mx-auto mb-3" />
        <p className="text-slate-300 text-sm font-medium mb-1">Drop photos or videos here</p>
        <p className="text-slate-500 text-xs mb-4">Supports JPG, PNG, MP4 up to 10 MB each</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => setForm({ ...form, files: Array.from(e.target.files) })}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current.click()}
          className="btn-ghost text-sm px-5 flex items-center gap-2 mx-auto"
        >
          <Upload size={13} />
          Browse Files
        </button>
      </div>

      {form.files && form.files.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {form.files.map((f, i) => (
            <div key={i} className="aspect-square rounded-lg bg-[rgba(14,165,233,0.08)] border border-[rgba(14,165,233,0.15)] flex flex-col items-center justify-center gap-1 p-2">
              <Camera size={20} className="text-slate-600" />
              <span className="text-slate-600 text-[10px] truncate w-full text-center">{f.name}</span>
            </div>
          ))}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Additional notes (optional)</label>
        <textarea
          className="input-field resize-none"
          rows={3}
          placeholder="Any additional context about the evidence…"
          value={form.notes}
          onChange={e => setForm({ ...form, notes: e.target.value })}
        />
      </div>
    </div>
  );
}

function StepReview({ form, aiLoading, aiResult }) {
  const cat = categories.find(c => c.id === form.category);
  const sev = severities.find(s => s.id === form.severity);

  return (
    <div className="space-y-4">
      {/* AI analysis banner */}
      <div className="card p-4 border-[rgba(168,85,247,0.25)] bg-[rgba(168,85,247,0.05)]">
        <div className="flex items-center gap-2 mb-2">
          <Brain size={14} className="text-purple-400" />
          <span className="text-purple-400 text-xs font-semibold">AI Categorization</span>
          {aiLoading && (
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
              <Loader size={12} className="text-purple-400" />
            </motion.div>
          )}
        </div>
        {aiLoading ? (
          <div className="space-y-2">
            {[80, 60].map((w, i) => (
              <div key={i} className="h-2.5 bg-[rgba(168,85,247,0.15)] rounded animate-pulse" style={{ width: `${w}%` }} />
            ))}
          </div>
        ) : (
          <p className="text-slate-300 text-sm">{aiResult || 'Analyzing your report…'}</p>
        )}
      </div>

      {/* Summary */}
      <div className="space-y-2">
        {[
          { label: 'Title', value: form.title || '—' },
          { label: 'Category', value: cat ? `${cat.icon} ${cat.label}` : '—' },
          { label: 'Severity', value: sev?.label || '—' },
          { label: 'Location', value: form.address || (form.latitude ? `${form.latitude.toFixed(4)}, ${form.longitude.toFixed(4)}` : '—') },
          { label: 'Description', value: form.description || '—' },
        ].map(({ label, value }) => (
          <div key={label} className="flex gap-3 py-2.5 border-b border-[rgba(14,165,233,0.08)]">
            <span className="text-slate-500 text-sm w-24 flex-shrink-0">{label}</span>
            <span className="text-slate-200 text-sm">{value}</span>
          </div>
        ))}
      </div>

      <div className="card p-3 bg-[rgba(16,185,129,0.05)] border-[rgba(16,185,129,0.2)]">
        <p className="text-success text-xs font-medium flex items-center gap-2">
          <CheckCircle size={12} />
          Your report will be verified and dispatched to the relevant authorities within 90 seconds.
        </p>
      </div>
    </div>
  );
}

const DEFAULT_FORM = {
  title: '', category: '', severity: '', description: '',
  address: '', latitude: 18.5204, longitude: 73.8567,
  files: [], notes: '',
};

export default function Report() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [form, setForm] = useState(DEFAULT_FORM);

  const validateStep = () => {
    if (step === 0) {
      if (!form.title.trim()) { alert('Please enter an incident title.'); return false; }
      if (!form.category) { alert('Please select a category.'); return false; }
      if (!form.severity) { alert('Please select a severity level.'); return false; }
      if (form.description.length < 10) { alert('Description must be at least 10 characters.'); return false; }
    }
    return true;
  };

  const goNext = () => {
    if (!validateStep()) return;
    if (step === 2) {
      setAiLoading(true);
      setTimeout(() => {
        setAiLoading(false);
        setAiResult(
          `Based on your description and location data, this appears to be a ${form.category || 'general'} incident with ${form.severity || 'medium'} risk. ` +
          `Nearest patrol unit is estimated 3.2 minutes away. Recommended action: Alert local precinct and request civilian evacuation from the immediate area.`
        );
        setStep(3);
      }, 2000);
      return;
    }
    if (step < 3) setStep(step + 1);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.category || !form.severity || !form.description) {
      alert('Please complete all required fields before submitting.');
      return;
    }
    try {
      setSubmitting(true);
      await createIncident({
        title: form.title,
        description: form.description,
        category: form.category,
        severity: form.severity,
        latitude: form.latitude,
        longitude: form.longitude,
        address: form.address || `${form.latitude.toFixed(4)}, ${form.longitude.toFixed(4)}`,
      });
      setSubmitted(true);
    } catch (error) {
      console.error('Submit error:', error);
      alert(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Failed to submit incident. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <AppLayout title="Incident Reported">
        <div className="max-w-md mx-auto text-center py-20">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', bounce: 0.4 }}
            className="w-20 h-20 rounded-full bg-[rgba(16,185,129,0.15)] border-2 border-success flex items-center justify-center mx-auto mb-6 glow-cyan"
          >
            <CheckCircle size={36} className="text-success" />
          </motion.div>
          <h2 className="text-2xl font-bold text-white mb-2">Report Submitted</h2>
          <p className="text-slate-400 text-sm mb-2">
            Report ID: <span className="text-electric font-mono">#SC-{Math.floor(Math.random() * 9000 + 1000)}</span>
          </p>
          <p className="text-slate-400 text-sm mb-8">
            Authorities have been notified. You'll receive updates on your report status.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => { setSubmitted(false); setStep(0); setForm(DEFAULT_FORM); setAiResult(''); }}
              className="btn-primary text-sm px-6 py-2.5"
            >
              Submit Another
            </button>
            <a href="/dashboard" className="btn-ghost text-sm px-6 py-2.5">Back to Dashboard</a>
          </div>
        </div>
      </AppLayout>
    );
  }

  const stepComponents = [
    <StepDetails form={form} setForm={setForm} />,
    <StepLocation form={form} setForm={setForm} />,
    <StepEvidence form={form} setForm={setForm} />,
    <StepReview form={form} aiLoading={aiLoading} aiResult={aiResult} />,
  ];

  return (
    <AppLayout title="Report Incident" subtitle="Submit a verified incident report">
      <div className="max-w-2xl mx-auto">
        {/* Progress steps */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{
                    background: i < step
                      ? 'linear-gradient(135deg,#10B981,#0EA5E9)'
                      : i === step
                      ? 'linear-gradient(135deg,#0EA5E9,#22D3EE)'
                      : 'rgba(14,165,233,0.1)',
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                >
                  {i < step ? <CheckCircle size={13} /> : i + 1}
                </motion.div>
                <span className={`text-xs font-medium hidden sm:block ${i === step ? 'text-white' : i < step ? 'text-success' : 'text-slate-600'}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 h-0.5 mx-1 relative">
                  <div className="absolute inset-0 bg-[rgba(14,165,233,0.1)] rounded" />
                  <motion.div
                    animate={{ width: i < step ? '100%' : '0%' }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-0 h-full bg-gradient-to-r from-success to-electric rounded"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Form card */}
        <div className="card p-6 mb-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="text-white font-semibold text-base mb-1">{STEPS[step]}</h2>
              <p className="text-slate-500 text-xs mb-5">
                {[
                  'Select the incident type and describe what happened',
                  'Pin the exact location of the incident',
                  'Upload supporting photos or videos (optional)',
                  'Review and submit your report',
                ][step]}
              </p>
              {stepComponents[step]}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="btn-ghost flex items-center gap-2 text-sm disabled:opacity-30"
          >
            <ChevronLeft size={14} /> Back
          </button>
          {step < 3 ? (
            <button onClick={goNext} className="btn-primary flex items-center gap-2 text-sm">
              {step === 2 ? (
                <><Brain size={14} /> Analyze with AI</>
              ) : (
                <>Continue <ChevronRight size={14} /></>
              )}
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary flex items-center gap-2 text-sm px-6 disabled:opacity-60"
            >
              {submitting ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <Zap size={14} />
              )}
              {submitting ? 'Submitting…' : 'Submit Report'}
            </button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
