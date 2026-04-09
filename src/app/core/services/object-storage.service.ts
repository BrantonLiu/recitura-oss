import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class ObjectStorageService {
  private authService = inject(AuthService);

  async upload(file: File, folder = 'uploads'): Promise<{ path: string }> {
    const client = await this.getAuthenticatedClient();
    const user = this.authService.user();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const path = `${user!.id}/${folder}/${crypto.randomUUID()}-${safeName}`;

    const { error } = await client.storage
      .from(this.authService.storageBucket())
      .upload(path, file, {
        upsert: false,
      });

    if (error) throw error;
    return { path };
  }

  async createSignedUrl(path: string, expiresIn = 3600): Promise<string> {
    const client = await this.getAuthenticatedClient();
    const { data, error } = await client.storage
      .from(this.authService.storageBucket())
      .createSignedUrl(path, expiresIn);

    if (error) throw error;
    return data.signedUrl;
  }

  async remove(path: string): Promise<void> {
    const client = await this.getAuthenticatedClient();
    const { error } = await client.storage.from(this.authService.storageBucket()).remove([path]);
    if (error) throw error;
  }

  private async getAuthenticatedClient() {
    await this.authService.init();
    const client = this.authService.getClient();
    const user = this.authService.user();

    if (!client || !user) {
      throw new Error('Authentication required');
    }

    return client;
  }
}
