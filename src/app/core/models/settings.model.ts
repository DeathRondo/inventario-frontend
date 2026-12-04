export type DigestFrequency = 'daily' | 'weekly' | 'never';

export interface Settings {
  business_name: string;
  currency: string;
  notifications_enabled: boolean;
  digest_frequency: DigestFrequency;
  alert_emails: string;
}