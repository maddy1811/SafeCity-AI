import { useEffect, useRef, useState } from "react";
import { motion } from 'framer-motion';
import {
  User, Bell, Shield, Lock, Activity, Camera,
  ChevronRight, CheckCircle, MapPin, Calendar,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import {
  getProfile,
  updateProfile,
  changePassword,
  uploadAvatar,
} from "../services/authService";

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'activity', label: 'Activity', icon: Activity },
];

const activityLog = [
  { action: 'Submitted incident report', detail: 'Theft — Downtown Market', time: '2 hours ago', icon: Activity, color: 'text-electric' },
  { action: 'Emergency SOS tested', detail: 'Test only — no dispatch', time: '1 day ago', icon: Shield, color: 'text-warning' },
  { action: 'Profile updated', detail: 'Email address changed', time: '3 days ago', icon: User, color: 'text-success' },
  { action: 'Incident report #1038', detail: 'Vandalism — East Mall', time: '5 days ago', icon: Activity, color: 'text-electric' },
  { action: 'Password changed', detail: 'Security update', time: '1 week ago', icon: Lock, color: 'text-purple-400' },
];

function ProfileTab() {
  const [saved, setSaved] = useState(false);
  const [user, setUser] = useState({});
  const save = async () => {
  try {
    const updatedUser = await updateProfile({
      name: user.name,
      city: user.city,
      phone: user.phone,
    });

    setUser(updatedUser);

    localStorage.setItem("user", JSON.stringify(updatedUser));

    setSaved(true);

    setTimeout(() => setSaved(false), 2000);

  } catch (error) {
    console.error(error);
    alert("Failed to update profile");
  }
};

const fileInputRef = useRef(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getProfile();
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
      } catch (err) {
        console.error(err);
      }
    };
    loadProfile();
  },[]);
  return (
    <div className="space-y-6">
      {/* Avatar */}
      <div className="card p-6 flex items-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-electric to-purple-accent flex items-center justify-center text-white text-2xl font-bold glow-blue">
            {
              user?.name
                ?.split(" ")
                .map(word => word[0])
                .join("")
                .toUpperCase() || "GU"
            }
          </div>
          <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-electric border-2 border-[#020408] flex items-center justify-center">
            <Camera size={12} className="text-white" />
          </button>
        </div>
        <div>
          <h3 className="text-white font-bold text-lg">
            {user?.name || "{user.name}"}
          </h3>
          <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-0.5">
            <MapPin size={12} className="text-electric" /> Pune, India
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className="stat-badge bg-[rgba(16,185,129,0.1)] text-success border border-[rgba(16,185,129,0.2)] text-[10px]">
              <CheckCircle size={9} /> Verified Citizen
            </span>
            <span className="stat-badge bg-[rgba(14,165,233,0.1)] text-electric border border-[rgba(14,165,233,0.2)] text-[10px]">
              23 Reports
            </span>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="card p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm mb-2">Personal Information</h3>
        <div className="grid sm:grid-cols-2 gap-4">

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              First Name
            </label>

            <input
              className="input-field"
              value={user.name?.split(" ")[0] || ""}
              onChange={(e) => {
                const lastName = user.name?.split(" ").slice(1).join(" ") || "";

                setUser({
                  ...user,
                  name: `${e.target.value} ${lastName}`.trim(),
                });
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Last Name
            </label>

            <input
              className="input-field"
              value={user.name?.split(" ").slice(1).join(" ") || ""}
              onChange={(e) => {
                const firstName = user.name?.split(" ")[0] || "";

                setUser({
                  ...user,
                  name: `${firstName} ${e.target.value}`.trim(),
                });
              }}
            />
          </div>

        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
          <input
            className="input-field"
            value={user.email || ""}
            onChange={(e) =>
              setUser({
                ...user,
                email: e.target.value,
              })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">City</label>
          <input
            className="input-field"
            value={user.city || ""}
            onChange={(e) =>
              setUser({
                ...user,
                city: e.target.value,
              })
            }
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Bio</label>
          <textarea
            className="input-field resize-none"
            rows={3}
            value={`Hi, I'm ${user.name || "Guest User"}, a ${user.role || "Citizen"} from ${user.city || "Pune"}.`}
          />
        </div>
        <div className="flex justify-end">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={save}
            className="btn-primary text-sm px-6 flex items-center gap-2"
          >
            {saved ? <><CheckCircle size={13} /> Saved!</> : 'Save Changes'}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function NotificationsTab() {
  const [prefs, setPrefs] = useState({
    critical: true, high: true, medium: false, low: false,
    email: true, push: true, sms: false,
    digest: true, nearby: true, resolved: false,
  });
  const toggle = (k) => setPrefs(p => ({ ...p, [k]: !p[k] }));

  const Toggle = ({ k }) => (
    <button
      onClick={() => toggle(k)}
      className={`w-10 h-5 rounded-full transition-all flex items-center px-0.5 ${prefs[k] ? 'bg-electric' : 'bg-[rgba(14,165,233,0.15)]'}`}
    >
      <motion.div animate={{ x: prefs[k] ? 20 : 0 }} transition={{ duration: 0.2 }} className="w-4 h-4 bg-white rounded-full" />
    </button>
  );

  const Row = ({ label, desc, k }) => (
    <div className="flex items-center justify-between py-3 border-b border-[rgba(14,165,233,0.06)] last:border-0">
      <div>
        <p className="text-slate-200 text-sm font-medium">{label}</p>
        {desc && <p className="text-slate-500 text-xs mt-0.5">{desc}</p>}
      </div>
      <Toggle k={k} />
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h3 className="text-white font-semibold text-sm mb-3">Alert Severity</h3>
        <Row label="Critical Alerts" desc="Immediate life safety threats" k="critical" />
        <Row label="High Priority" desc="Serious incidents near you" k="high" />
        <Row label="Medium Priority" desc="Moderate safety concerns" k="medium" />
        <Row label="Low Priority" desc="Minor incidents and updates" k="low" />
      </div>
      <div className="card p-5">
        <h3 className="text-white font-semibold text-sm mb-3">Delivery Channels</h3>
        <Row label="Push Notifications" desc="In-app and mobile push" k="push" />
        <Row label="Email Alerts" desc="Sent to maddy@safecity.ai" k="email" />
        <Row label="SMS Alerts" desc="Text messages to your phone" k="sms" />
      </div>
      <div className="card p-5">
        <h3 className="text-white font-semibold text-sm mb-3">Preferences</h3>
        <Row label="Daily Safety Digest" desc="Morning summary of your area" k="digest" />
        <Row label="Nearby Incidents" desc="Within 1 km of your location" k="nearby" />
        <Row label="Resolution Updates" desc="When your reports are resolved" k="resolved" />
      </div>
    </div>
  );
}

function SecurityTab() {
  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handlePasswordChange = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      alert("New passwords do not match.");
      return;
    }

    try {
      await changePassword({
        current_password: passwords.current,
        new_password: passwords.newPassword,
      });

      alert("Password updated successfully!");

      setPasswords({
        current: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Failed to change password."
      );
    }
  };

  return (
    <div className="space-y-4">

      {/* Change Password */}
      <div className="card p-5">
        <h3 className="text-white font-semibold text-sm mb-4">
          Change Password
        </h3>

        <div className="space-y-3">

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Current Password
            </label>

            <input
              type="password"
              className="input-field"
              value={passwords.current}
              onChange={(e) =>
                setPasswords({
                  ...passwords,
                  current: e.target.value,
                })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              New Password
            </label>

            <input
              type="password"
              className="input-field"
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords({
                  ...passwords,
                  newPassword: e.target.value,
                })
              }
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Confirm Password
            </label>

            <input
              type="password"
              className="input-field"
              value={passwords.confirmPassword}
              onChange={(e) =>
                setPasswords({
                  ...passwords,
                  confirmPassword: e.target.value,
                })
              }
            />
          </div>

          <button
            onClick={handlePasswordChange}
            className="btn-primary text-sm px-5 py-2.5 mt-1"
          >
            Update Password
          </button>

        </div>
      </div>

      {/* Two-Factor Authentication */}
      <div className="card p-5">
        <h3 className="text-white font-semibold text-sm mb-4">
          Two-Factor Authentication
        </h3>

        <div className="flex items-center justify-between p-3 rounded-lg bg-[rgba(16,185,129,0.05)] border border-[rgba(16,185,129,0.15)] mb-4">
          <div className="flex items-center gap-3">
            <CheckCircle size={18} className="text-success" />
            <div>
              <p className="text-white text-sm font-medium">
                2FA Enabled
              </p>
              <p className="text-slate-500 text-xs">
                Authenticator app (TOTP)
              </p>
            </div>
          </div>

          <button className="btn-ghost text-xs py-1.5 px-3">
            Manage
          </button>
        </div>
      </div>

      {/* Active Sessions */}
      <div className="card p-5">
        <h3 className="text-white font-semibold text-sm mb-3">
          Active Sessions
        </h3>

        <div className="space-y-2">

          {[
            {
              device: "Chrome on Windows",
              location: "Pune, IN",
              current: true,
            },
            {
              device: "Safari on iPhone 15",
              location: "Mumbai, IN",
              current: false,
            },
          ].map((s, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 rounded-lg border border-[rgba(14,165,233,0.1)]"
            >
              <div>
                <p className="text-slate-200 text-sm">
                  {s.device}
                </p>

                <p className="text-slate-500 text-xs">
                  {s.location}
                </p>
              </div>

              {s.current ? (
                <span className="stat-badge bg-[rgba(16,185,129,0.1)] text-success text-[10px]">
                  Current
                </span>
              ) : (
                <button className="text-danger text-xs">
                  Revoke
                </button>
              )}
            </div>
          ))}

        </div>
      </div>

    </div>
  );
}

function ActivityTab() {
  return (
    <div className="card p-5">
      <h3 className="text-white font-semibold text-sm mb-4">Recent Activity</h3>
      <div className="space-y-1">
        {activityLog.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center gap-3 py-3 border-b border-[rgba(14,165,233,0.06)] last:border-0"
            >
              <div className="w-8 h-8 rounded-lg bg-[rgba(14,165,233,0.08)] flex items-center justify-center flex-shrink-0">
                <Icon size={14} className={item.color} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-200 text-sm font-medium">{item.action}</p>
                <p className="text-slate-500 text-xs truncate">{item.detail}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Calendar size={10} className="text-slate-600" />
                <span className="text-slate-600 text-xs">{item.time}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default function Profile() {
  const [activeTab, setActiveTab] = useState('profile');

  const contentMap = {
    profile: <ProfileTab />,
    notifications: <NotificationsTab />,
    security: <SecurityTab />,
    activity: <ActivityTab />,
  };

  return (
    <AppLayout title="Profile & Settings" subtitle="Manage your account and preferences">
      <div className="max-w-3xl mx-auto">
        {/* Tabs */}
        <div className="flex items-center gap-1 glass p-1 rounded-xl mb-6 w-fit">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === id
                ? 'bg-[rgba(14,165,233,0.15)] text-electric border border-[rgba(14,165,233,0.25)]'
                : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {contentMap[activeTab]}
        </motion.div>
      </div>
    </AppLayout>
  );
}
