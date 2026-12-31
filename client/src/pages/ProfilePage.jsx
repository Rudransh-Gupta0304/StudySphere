import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  Lock,
  Save,
  Target,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { useStudy } from '../hooks/useStudy';
import { authService } from '../services/authService';
import { SUBJECT_COLOR_PRESETS } from '../utils/constants';

function getInitials(name = 'Student') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function ProfilePage() {
  const { profile, subjects, notes, assignments, updateProfile, showToast } =
    useStudy();
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [exporting, setExporting] = useState(false);

  const formState = draft ?? profile;
  const setFormState = (updater) => {
    setDraft((prev) => {
      const base = prev ?? profile;
      return typeof updater === 'function' ? updater(base) : updater;
    });
  };

  const completedTasks = assignments.filter((a) => a.completed).length;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    setSaving(true);
    try {
      await updateProfile({
        ...formState,
        name: formState.name.trim(),
        email: formState.email.trim(),
        targetHoursPerWeek: Number(formState.targetHoursPerWeek) || 25,
      });
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New password and confirmation do not match', 'error');
      return;
    }

    setUpdatingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      showToast('Password updated successfully');
    } catch (err) {
      showToast(err.message || 'Unable to update password', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const payload = await authService.exportUserData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `studysphere-export-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      showToast('Academic data exported as JSON', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to export data', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Student Profile"
          subtitle="Manage your personal details, academic program information, and weekly study targets."
          action={
            <Button
              size="sm"
              variant="secondary"
              disabled={exporting}
              onClick={handleExportData}
            >
              <Download className="h-3.5 w-3.5" />
              {exporting ? 'Exporting...' : 'Export My Data'}
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Identity Summary Card */}
          <section className="theme-transition space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)] lg:col-span-4">
            <div className="flex flex-col items-center text-center">
              <div
                className="flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-md transition-colors"
                style={{ backgroundColor: formState.avatarColor || '#2563EB' }}
              >
                {getInitials(formState.name)}
              </div>
              <h2 className="mt-4 text-lg font-bold text-[var(--text-primary)]">
                {formState.name}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {formState.email}
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                <GraduationCap className="h-3.5 w-3.5" />
                {formState.course}
              </span>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <p className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
                Avatar Accent Color
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUBJECT_COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() =>
                      setFormState((p) => ({ ...p, avatarColor: color }))
                    }
                    aria-label={`Set avatar color ${color}`}
                    className="h-6 w-6 rounded-full transition-transform hover:scale-110 cursor-pointer"
                    style={{
                      backgroundColor: color,
                      boxShadow:
                        formState.avatarColor === color
                          ? `0 0 0 2px var(--bg-surface), 0 0 0 4px ${color}`
                          : 'none',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-4">
              <div className="rounded-xl bg-[var(--bg-surface-subtle)] p-3">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  <BookOpen className="h-3.5 w-3.5 text-[#3B82F6]" />
                  <span>Subjects</span>
                </div>
                <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                  {subjects.length}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-surface-subtle)] p-3">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  <FileText className="h-3.5 w-3.5 text-[#06B6D4]" />
                  <span>Notes</span>
                </div>
                <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                  {notes.length}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-surface-subtle)] p-3">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                  <span>Completed</span>
                </div>
                <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                  {completedTasks}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-surface-subtle)] p-3">
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  <Target className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Weekly Goal</span>
                </div>
                <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                  {formState.targetHoursPerWeek}h
                </p>
              </div>
            </div>
          </section>

          {/* Right Editable Form */}
          <section className="theme-transition rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)] lg:col-span-8">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Academic &amp; Personal Information
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Changes save directly to your StudySphere account in MongoDB.
            </p>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, email: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    University / Institution
                  </label>
                  <input
                    type="text"
                    value={formState.university}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        university: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Degree / Course
                  </label>
                  <input
                    type="text"
                    value={formState.course}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, course: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Semester
                  </label>
                  <input
                    type="text"
                    value={formState.semester}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, semester: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Current GPA
                  </label>
                  <input
                    type="text"
                    value={formState.gpa}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, gpa: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Weekly Goal (hrs)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="80"
                    value={formState.targetHoursPerWeek}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        targetHoursPerWeek: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Academic Bio &amp; Focus Areas
                </label>
                <textarea
                  rows={3}
                  value={formState.bio}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, bio: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </form>
          </section>
        </div>

        {/* Account Security: Change Password */}
        <section className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[var(--brand-primary)]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Account Security
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Update your password by verifying your current credentials.
          </p>

          <form
            onSubmit={handlePasswordChange}
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Current Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    currentPassword: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    newPassword: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    confirmPassword: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div className="flex justify-end sm:col-span-3">
              <Button
                type="submit"
                variant="secondary"
                disabled={updatingPassword}
              >
                <Lock className="h-3.5 w-3.5" />
                {updatingPassword ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </PageTransition>
  );
}
