'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, RefreshCw, CheckCircle2 } from 'lucide-react';
import RadarShell from '@/components/radar/RadarShell';
import type { RadarProfile, SkillCategory } from '@/lib/radar/types';

export default function ProfileIntelligencePage() {
  const [profile, setProfile] = useState<RadarProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [msg, setMsg] = useState('');

  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'frontend' as SkillCategory,
    proficiency: 'working' as 'familiar' | 'working' | 'proficient',
  });

  const [newExp, setNewExp] = useState({
    company: '',
    role: '',
    start_date: '',
    end_date: '',
    description: '',
    technologies: '',
  });

  const [newProj, setNewProj] = useState({
    title: '',
    business_domain: '',
    problem_addressed: '',
    personal_contribution: '',
    technologies: '',
    outcomes: '',
    github_url: '',
    live_url: '',
  });

  async function loadProfile() {
    setLoading(true);
    try {
      const res = await fetch('/api/radar/profile');
      if (res.ok) {
        const d = await res.json();
        setProfile(d.profile);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function patchProfile(action: string, payload: unknown) {
    setSaving(true);
    setMsg('');
    try {
      const res = await fetch('/api/radar/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      });
      const d = await res.json();
      if (res.ok && d.profile) {
        setProfile(d.profile);
        setMsg('Profile updated.');
      } else {
        setMsg(d.error || 'Update failed.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleRerunMatching() {
    setReanalyzing(true);
    setMsg('');
    try {
      const res = await fetch('/api/radar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reanalyze: true }),
      });
      const d = await res.json();
      if (res.ok) {
        setMsg(`Re-evaluated ${d.reanalyzed ?? 0} active jobs against current profile.`);
      }
    } finally {
      setReanalyzing(false);
    }
  }

  if (loading || !profile) {
    return (
      <RadarShell title="Profile Intelligence">
        <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </RadarShell>
    );
  }

  return (
    <RadarShell
      title="Profile Intelligence"
      subtitle={`Profile completeness: ${profile.completeness_score}% · AI matching reads directly from these records`}
      actions={
        <button
          onClick={handleRerunMatching}
          disabled={reanalyzing}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={13} className={reanalyzing ? 'animate-spin' : ''} />
          {reanalyzing ? 'Re-Evaluating...' : 'Re-Run Job Matching'}
        </button>
      }
    >
      <div className="space-y-6">
        {msg && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 size={15} /> {msg}
          </div>
        )}

        {/* Completeness Bar */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-800">
            <span>Profile Completeness</span>
            <span>{profile.completeness_score}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-sky-600 transition-all"
              style={{ width: `${profile.completeness_score}%` }}
            />
          </div>
        </section>

        {/* Core Identity & Positioning */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Professional Summary & Positioning</h2>
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <input
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              placeholder="Full Name"
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              value={profile.primary_role}
              onChange={(e) => setProfile({ ...profile, primary_role: e.target.value })}
              placeholder="Primary Role"
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              value={profile.portfolio_url}
              onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })}
              placeholder="Portfolio URL"
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              value={profile.github_url || ''}
              onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
              placeholder="GitHub URL"
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <input
            value={profile.positioning}
            onChange={(e) => setProfile({ ...profile, positioning: e.target.value })}
            placeholder="Positioning statement"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            value={profile.summary}
            onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
            placeholder="Professional summary"
            className="w-full rounded-lg border border-slate-300 p-3 text-sm"
          />
          <button
            disabled={saving}
            onClick={() =>
              patchProfile('update_profile', {
                full_name: profile.full_name,
                primary_role: profile.primary_role,
                positioning: profile.positioning,
                summary: profile.summary,
                portfolio_url: profile.portfolio_url,
                github_url: profile.github_url || '',
                linkedin_url: profile.linkedin_url || '',
                preferred_roles: profile.preferred_roles,
              })
            }
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Save Summary
          </button>
        </section>

        {/* Technical Skills */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">
            Verified Technical Skills ({profile.skills.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((s) => (
              <span
                key={s.id || s.slug}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-800"
              >
                <span>{s.name}</span>
                <span className="text-[10px] text-slate-500">({s.proficiency})</span>
                {s.id && (
                  <button
                    onClick={() => patchProfile('remove_skill', { profile_skill_id: s.id })}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3 text-xs">
            <input
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              placeholder="Add skill (e.g. Docker)"
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
            <select
              value={newSkill.category}
              onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value as SkillCategory })}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5"
            >
              <option value="frontend">Frontend</option>
              <option value="backend">Backend</option>
              <option value="database">Database</option>
              <option value="ai_data">AI & Data</option>
              <option value="design">Design</option>
              <option value="devops">DevOps</option>
            </select>
            <select
              value={newSkill.proficiency}
              onChange={(e) =>
                setNewSkill({
                  ...newSkill,
                  proficiency: e.target.value as 'familiar' | 'working' | 'proficient',
                })
              }
              className="rounded-lg border border-slate-300 px-2.5 py-1.5"
            >
              <option value="familiar">Familiar</option>
              <option value="working">Working</option>
              <option value="proficient">Proficient</option>
            </select>
            <button
              onClick={() => {
                if (!newSkill.name.trim()) return;
                patchProfile('upsert_skill', newSkill);
                setNewSkill({ name: '', category: 'frontend', proficiency: 'working' });
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white"
            >
              <Plus size={13} /> Add Skill
            </button>
          </div>
        </section>

        {/* Work Experiences */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Work Experience</h2>
          <div className="space-y-3">
            {profile.experiences.map((exp) => (
              <div key={exp.id} className="flex items-start justify-between rounded-lg border border-slate-200 p-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">
                    {exp.role} · {exp.company}
                  </div>
                  <div className="text-slate-500">
                    {exp.start_date} — {exp.end_date || 'Present'}
                  </div>
                  <p className="mt-1 text-slate-600">{exp.description}</p>
                </div>
                {exp.id && (
                  <button
                    onClick={() => patchProfile('delete_experience', { id: exp.id })}
                    className="p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid gap-2 border-t border-slate-100 pt-3 text-xs sm:grid-cols-2">
            <input
              placeholder="Company"
              value={newExp.company}
              onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
            <input
              placeholder="Role"
              value={newExp.role}
              onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
            <input
              placeholder="Start Date (e.g. Jan 2026)"
              value={newExp.start_date}
              onChange={(e) => setNewExp({ ...newExp, start_date: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
            <input
              placeholder="Technologies (comma-separated)"
              value={newExp.technologies}
              onChange={(e) => setNewExp({ ...newExp, technologies: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
            <textarea
              placeholder="Experience description..."
              value={newExp.description}
              onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
              className="rounded-lg border border-slate-300 p-2 sm:col-span-2"
            />
            <button
              onClick={() => {
                if (!newExp.company || !newExp.role || !newExp.description) return;
                patchProfile('upsert_experience', {
                  ...newExp,
                  end_date: newExp.end_date || null,
                  is_current: !newExp.end_date,
                  technologies: newExp.technologies.split(',').map((t) => t.trim()).filter(Boolean),
                });
                setNewExp({ company: '', role: '', start_date: '', end_date: '', description: '', technologies: '' });
              }}
              className="w-fit rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white"
            >
              Add Experience
            </button>
          </div>
        </section>

        {/* Portfolio Projects */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Portfolio Projects</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {profile.portfolio_projects.map((proj) => (
              <div key={proj.id || proj.slug} className="rounded-lg border border-slate-200 p-3 text-xs space-y-1">
                <div className="flex items-start justify-between">
                  <div className="font-semibold text-slate-900">{proj.title}</div>
                  {proj.id && (
                    <button
                      onClick={() => patchProfile('delete_project', { id: proj.id })}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="text-sky-700 font-medium">{proj.business_domain}</div>
                <p className="text-slate-600">{proj.personal_contribution}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-2 border-t border-slate-100 pt-3 text-xs sm:grid-cols-2">
            <input
              placeholder="Project Title"
              value={newProj.title}
              onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
            <input
              placeholder="Business Domain"
              value={newProj.business_domain}
              onChange={(e) => setNewProj({ ...newProj, business_domain: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
            <input
              placeholder="GitHub URL (optional)"
              value={newProj.github_url}
              onChange={(e) => setNewProj({ ...newProj, github_url: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
            <input
              placeholder="Live Demo URL (optional)"
              value={newProj.live_url}
              onChange={(e) => setNewProj({ ...newProj, live_url: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
            <input
              placeholder="Technologies (comma-separated)"
              value={newProj.technologies}
              onChange={(e) => setNewProj({ ...newProj, technologies: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 sm:col-span-2"
            />
            <textarea
              placeholder="Problem addressed..."
              value={newProj.problem_addressed}
              onChange={(e) => setNewProj({ ...newProj, problem_addressed: e.target.value })}
              className="rounded-lg border border-slate-300 p-2"
            />
            <textarea
              placeholder="Your personal contribution..."
              value={newProj.personal_contribution}
              onChange={(e) => setNewProj({ ...newProj, personal_contribution: e.target.value })}
              className="rounded-lg border border-slate-300 p-2"
            />
            <input
              placeholder="Demonstrable outcome..."
              value={newProj.outcomes}
              onChange={(e) => setNewProj({ ...newProj, outcomes: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 sm:col-span-2"
            />
            <button
              onClick={() => {
                if (!newProj.title || !newProj.personal_contribution) return;
                patchProfile('upsert_project', {
                  ...newProj,
                  technologies: newProj.technologies.split(',').map((t) => t.trim()).filter(Boolean),
                  is_featured: true,
                });
                setNewProj({
                  title: '',
                  business_domain: '',
                  problem_addressed: '',
                  personal_contribution: '',
                  technologies: '',
                  outcomes: '',
                  github_url: '',
                  live_url: '',
                });
              }}
              className="w-fit rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white"
            >
              Add Project
            </button>
          </div>
        </section>
      </div>
    </RadarShell>
  );
}
