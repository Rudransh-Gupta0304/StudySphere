import { Bell, Keyboard, Layout, LogOut, Moon, Server, Sun } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/PageHeader';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';
import { Button } from '../components/ui/Button';
import { useTheme } from '../hooks/useTheme';
import { useStudy } from '../hooks/useStudy';
import { useAuth } from '../hooks/useAuth';
import { apiConfig } from '../services/api';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { preferences, updatePreferences } = useStudy();
  const { logout } = useAuth();

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Settings"
          subtitle="Customize your StudySphere theme, display density, calendar defaults, and in-app alerts."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Appearance */}
          <section className="theme-transition rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Appearance &amp; Theme
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Saved automatically in LocalStorage and restored across sessions.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`theme-transition flex items-center gap-3 rounded-xl border p-4 text-left cursor-pointer ${
                  theme === 'light'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-soft)] ring-2 ring-[var(--brand-primary)]/20'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                  <Sun className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Light Mode
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Clean minimal SaaS
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`theme-transition flex items-center gap-3 rounded-xl border p-4 text-left cursor-pointer ${
                  theme === 'dark'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-soft)] ring-2 ring-[var(--brand-primary)]/25'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B82F6]/15 text-[#60A5FA]">
                  <Moon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Dark Mode
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Deep charcoal workspace
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* Display & Calendar Preferences */}
          <section className="theme-transition rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
            <div className="flex items-center gap-2">
              <Layout className="h-4 w-4 text-[var(--brand-primary)]" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Display &amp; Calendar
              </h2>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Compact Layout Density
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Reduce vertical padding across workspace pages
                  </p>
                </div>
                <ToggleSwitch
                  checked={preferences.compactMode}
                  onChange={(val) => updatePreferences({ compactMode: val })}
                  label="Toggle compact layout"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Show Weekends on Calendar
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Include Saturday and Sunday columns in calendar views
                  </p>
                </div>
                <ToggleSwitch
                  checked={preferences.showWeekends}
                  onChange={(val) => updatePreferences({ showWeekends: val })}
                  label="Toggle calendar weekends"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Start Week on Monday
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Align weekly schedules with academic Monday–Sunday weeks
                  </p>
                </div>
                <ToggleSwitch
                  checked={preferences.startWeekOnMonday}
                  onChange={(val) =>
                    updatePreferences({ startWeekOnMonday: val })
                  }
                  label="Toggle Monday start"
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Default Calendar View
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Initial view when opening the Calendar page
                  </p>
                </div>
                <select
                  value={preferences.defaultCalendarView}
                  onChange={(e) =>
                    updatePreferences({ defaultCalendarView: e.target.value })
                  }
                  className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  <option value="dayGridMonth">Month View</option>
                  <option value="timeGridWeek">Week View</option>
                  <option value="timeGridDay">Day View</option>
                </select>
              </div>
            </div>
          </section>

          {/* In-App Notification Preferences */}
          <section className="theme-transition rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#F59E0B]" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                In-App Notification Preferences
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Control which academic alerts appear in your in-app Notification
              Center.
            </p>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Exam &amp; Test Reminders
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Highlight upcoming exams on Dashboard and alerts
                  </p>
                </div>
                <ToggleSwitch
                  checked={preferences.notifyExams}
                  onChange={(val) => updatePreferences({ notifyExams: val })}
                  label="Toggle exam reminders"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Assignment Deadlines
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Surface pending tasks nearing their due date
                  </p>
                </div>
                <ToggleSwitch
                  checked={preferences.notifyAssignments}
                  onChange={(val) =>
                    updatePreferences({ notifyAssignments: val })
                  }
                  label="Toggle assignment alerts"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Study Streak &amp; Goal Milestones
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Celebrate weekly study hour targets and focus streaks
                  </p>
                </div>
                <ToggleSwitch
                  checked={preferences.notifyStudyGoals}
                  onChange={(val) =>
                    updatePreferences({ notifyStudyGoals: val })
                  }
                  label="Toggle study goal milestones"
                />
              </div>
            </div>
          </section>

          {/* General / Account Session & API Status */}
          <section className="theme-transition flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
            <div>
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-[#10B981]" />
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Backend Sync &amp; Session
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Your StudySphere workspace syncs securely with the Express +
                MongoDB REST API using JWT authentication.
              </p>
              <div className="mt-4 rounded-xl bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs">
                <span className="text-[var(--text-secondary)]">API Endpoint: </span>
                <code className="font-mono font-semibold text-[var(--text-primary)]">
                  {apiConfig.baseUrl}
                </code>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Sign Out
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  End your current authenticated session on this device
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={logout}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </div>
          </section>
        </div>

        {/* Keyboard Shortcuts Reference */}
        <section className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-[var(--brand-primary)]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Keyboard Shortcuts
            </h2>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Navigate StudySphere faster using built-in keyboard commands.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              { keys: 'Ctrl + K', desc: 'Open Command Palette' },
              { keys: 'Esc', desc: 'Close modal or dropdown' },
              { keys: 'Enter', desc: 'Run highlighted command / add tag' },
            ].map((item) => (
              <div
                key={item.keys}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-xs"
              >
                <span className="text-[var(--text-secondary)]">{item.desc}</span>
                <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                  {item.keys}
                </kbd>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
