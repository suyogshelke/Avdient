export type InquiryStatus =
  | 'new'
  | 'reviewing'
  | 'proposal'
  | 'in_progress'
  | 'completed'
  | 'archived';

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'Received',
  reviewing: 'Under Review',
  proposal: 'Proposal & Scope',
  in_progress: 'In Progress',
  completed: 'Completed',
  archived: 'Archived',
};

// Extends Wrangler-generated Env with optional Cloudflare Secrets configured in Dashboard / .dev.vars
export type WorkerEnv = Env & {
  OWNER_EMAIL?: string;
  OWNER_PASSWORD?: string;
  SESSION_SECRET?: string;
  APPS_SCRIPT_WEBHOOK_URL?: string;
  APPS_SCRIPT_SECRET?: string;
  BREVO_API_KEY?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
};
