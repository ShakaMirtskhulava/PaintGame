/**
 * Azure Blob Storage adapter (stub).
 * Swap LocalStore persistence for blob read/write when credentials are ready.
 *
 * Suggested container layout:
 *   users/{username}.json  → UserAccount
 *   index/users.json       → username list / session metadata
 */

import type { AuthStore, UserAccount } from '../types';

export interface CloudStorageAdapter {
  loadStore(): Promise<AuthStore | null>;
  saveStore(store: AuthStore): Promise<void>;
  loadUser(username: string): Promise<UserAccount | null>;
  saveUser(account: UserAccount): Promise<void>;
}

export interface AzureBlobConfig {
  accountName: string;
  containerName: string;
  sasToken: string;
}

/**
 * Placeholder implementation. Throws until configured.
 * Wire with `@azure/storage-blob` or REST + SAS when ready.
 */
export class AzureBlobAdapter implements CloudStorageAdapter {
  private readonly config: AzureBlobConfig | null;

  constructor(config: AzureBlobConfig | null = null) {
    this.config = config;
  }

  private assertConfigured(): asserts this is this & { config: AzureBlobConfig } {
    if (!this.config?.accountName || !this.config.sasToken) {
      throw new Error(
        'AzureBlobAdapter is not configured. Provide accountName, containerName, and sasToken.',
      );
    }
  }

  async loadStore(): Promise<AuthStore | null> {
    this.assertConfigured();
    // TODO: GET https://{account}.blob.core.windows.net/{container}/index/store.json?{sas}
    throw new Error('AzureBlobAdapter.loadStore not implemented yet');
  }

  async saveStore(_store: AuthStore): Promise<void> {
    this.assertConfigured();
    // TODO: PUT blob with JSON body
    throw new Error('AzureBlobAdapter.saveStore not implemented yet');
  }

  async loadUser(_username: string): Promise<UserAccount | null> {
    this.assertConfigured();
    throw new Error('AzureBlobAdapter.loadUser not implemented yet');
  }

  async saveUser(_account: UserAccount): Promise<void> {
    this.assertConfigured();
    throw new Error('AzureBlobAdapter.saveUser not implemented yet');
  }
}

/** Factory used by the app — currently returns null (local-only). */
export function createCloudAdapter(): CloudStorageAdapter | null {
  return null;
}
