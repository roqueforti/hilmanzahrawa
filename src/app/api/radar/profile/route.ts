import { NextResponse } from 'next/server';
import { getRadarAdminClient, requireRadarApiAuth } from '@/lib/radar/auth';
import {
  computeProfileCompleteness,
  ensureAndLoadRadarProfile,
  loadRadarProfileById,
} from '@/lib/radar/profile';
import {
  experienceInputSchema,
  preferencesUpdateSchema,
  profileUpdateSchema,
  projectInputSchema,
  skillInputSchema,
} from '@/lib/radar/schemas';

export async function GET() {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  const auth = await requireRadarApiAuth();
  if (!auth.ok) return auth.response;

  const profile = await ensureAndLoadRadarProfile(auth.user);
  const admin = getRadarAdminClient();
  const body = (await request.json().catch(() => null)) as {
    action?: string;
    payload?: unknown;
  } | null;

  if (!body?.action) {
    return NextResponse.json({ error: 'Missing action' }, { status: 400 });
  }

  switch (body.action) {
    case 'update_profile': {
      const parsed = profileUpdateSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid profile fields', issues: parsed.error.issues }, { status: 400 });
      }
      const completeness = computeProfileCompleteness({
        summary: parsed.data.summary,
        skillsCount: profile.skills.length,
        experiencesCount: profile.experiences.length,
        projectsCount: profile.portfolio_projects.length,
        preferredRolesCount: parsed.data.preferred_roles.length,
      });

      const { data: row } = await admin
        .from('profiles')
        .select('revision_history')
        .eq('id', profile.id)
        .single();
      const revisions = Array.isArray(row?.revision_history) ? [...row.revision_history] : [];
      revisions.unshift({
        at: new Date().toISOString(),
        primary_role: profile.primary_role,
        positioning: profile.positioning,
      });

      await admin
        .from('profiles')
        .update({
          ...parsed.data,
          github_url: parsed.data.github_url || null,
          linkedin_url: parsed.data.linkedin_url || null,
          completeness_score: completeness,
          revision_history: revisions.slice(0, 15),
        })
        .eq('id', profile.id);
      break;
    }

    case 'upsert_skill': {
      const parsed = skillInputSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid skill', issues: parsed.error.issues }, { status: 400 });
      }
      const slug = parsed.data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const { data: skillRow, error: sErr } = await admin
        .from('skills')
        .upsert({ name: parsed.data.name, slug, category: parsed.data.category }, { onConflict: 'slug' })
        .select('id')
        .single();
      if (sErr || !skillRow) {
        return NextResponse.json({ error: sErr?.message || 'Failed to save skill' }, { status: 500 });
      }
      await admin.from('profile_skills').upsert(
        {
          profile_id: profile.id,
          skill_id: skillRow.id,
          proficiency: parsed.data.proficiency,
          evidence_note: parsed.data.evidence_note || null,
        },
        { onConflict: 'profile_id,skill_id' }
      );
      break;
    }

    case 'remove_skill': {
      const { profile_skill_id } = (body.payload || {}) as { profile_skill_id?: string };
      if (!profile_skill_id) {
        return NextResponse.json({ error: 'profile_skill_id required' }, { status: 400 });
      }
      await admin
        .from('profile_skills')
        .delete()
        .eq('id', profile_skill_id)
        .eq('profile_id', profile.id);
      break;
    }

    case 'upsert_experience': {
      const parsed = experienceInputSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid experience', issues: parsed.error.issues }, { status: 400 });
      }
      if (parsed.data.id) {
        await admin
          .from('radar_experiences')
          .update(parsed.data)
          .eq('id', parsed.data.id)
          .eq('profile_id', profile.id);
      } else {
        await admin.from('radar_experiences').insert({ profile_id: profile.id, ...parsed.data });
      }
      break;
    }

    case 'delete_experience': {
      const { id } = (body.payload || {}) as { id?: string };
      if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
      await admin.from('radar_experiences').delete().eq('id', id).eq('profile_id', profile.id);
      break;
    }

    case 'upsert_project': {
      const parsed = projectInputSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid project', issues: parsed.error.issues }, { status: 400 });
      }
      const slug = parsed.data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const rowData = {
        ...parsed.data,
        slug,
        github_url: parsed.data.github_url || null,
        live_url: parsed.data.live_url || null,
      };
      if (parsed.data.id) {
        await admin
          .from('portfolio_projects')
          .update(rowData)
          .eq('id', parsed.data.id)
          .eq('profile_id', profile.id);
      } else {
        await admin
          .from('portfolio_projects')
          .upsert({ profile_id: profile.id, ...rowData }, { onConflict: 'profile_id,slug' });
      }
      break;
    }

    case 'delete_project': {
      const { id } = (body.payload || {}) as { id?: string };
      if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
      await admin.from('portfolio_projects').delete().eq('id', id).eq('profile_id', profile.id);
      break;
    }

    case 'update_preferences': {
      const parsed = preferencesUpdateSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid preferences', issues: parsed.error.issues }, { status: 400 });
      }
      await admin
        .from('user_preferences')
        .upsert({ profile_id: profile.id, ...parsed.data }, { onConflict: 'profile_id' });
      break;
    }

    default:
      return NextResponse.json({ error: `Unknown action: ${body.action}` }, { status: 400 });
  }

  const updated = await loadRadarProfileById(profile.id);
  const newCompleteness = computeProfileCompleteness({
    summary: updated.summary,
    skillsCount: updated.skills.length,
    experiencesCount: updated.experiences.length,
    projectsCount: updated.portfolio_projects.length,
    preferredRolesCount: updated.preferred_roles.length,
  });
  await admin.from('profiles').update({ completeness_score: newCompleteness }).eq('id', profile.id);
  updated.completeness_score = newCompleteness;

  return NextResponse.json({ profile: updated });
}
