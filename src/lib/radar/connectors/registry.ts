import { JobicyAdapter } from './jobicy';
import { LinkedInAdapter } from './linkedin';
import { RemoteOkAdapter } from './remoteok';
import { RemotiveAdapter } from './remotive';
import type { JobSourceAdapter } from './types';
import { WeWorkRemotelyAdapter } from './weworkremotely';
import { UpworkAdapter } from './upwork';

const ADAPTERS: Record<string, JobSourceAdapter> = {
  'remote-ok': new RemoteOkAdapter(),
  remotive: new RemotiveAdapter(),
  jobicy: new JobicyAdapter(),
  'we-work-remotely': new WeWorkRemotelyAdapter(),
  upwork: new UpworkAdapter(),
  linkedin: new LinkedInAdapter(),
};

export function getAdapterBySlug(slug: string): JobSourceAdapter | null {
  return ADAPTERS[slug] || null;
}

export function getAllAdapters(): JobSourceAdapter[] {
  return Object.values(ADAPTERS);
}
