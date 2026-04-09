import { Injectable, effect, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { ObjectStorageService } from './object-storage.service';

type ProfileRow = {
  avatar_path: string | null;
  display_name: string | null;
  email: string | null;
  id: string;
};

type ProfileState = {
  avatarPath: string | null;
  avatarUrl: string | null;
  displayName: string | null;
  email: string | null;
  id: string;
};

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private authService = inject(AuthService);
  private objectStorageService = inject(ObjectStorageService);
  private activeUserId: string | null = null;

  profile = signal<ProfileState | null>(null);
  loading = signal(false);
  uploadError = signal('');
  uploading = signal(false);

  constructor() {
    effect(() => {
      const initialized = this.authService.initialized();
      const user = this.authService.user();

      if (!initialized) return;

      if (!user) {
        this.activeUserId = null;
        this.profile.set(null);
        this.uploadError.set('');
        return;
      }

      if (user.id === this.activeUserId) return;

      this.activeUserId = user.id;
      void this.loadProfile();
    });
  }

  async uploadAvatar(file: File): Promise<void> {
    this.uploadError.set('');
    this.uploading.set(true);

    try {
      const previousPath = this.profile()?.avatarPath ?? null;
      const { path } = await this.objectStorageService.upload(file, 'avatars');
      const nextProfile = await this.upsertProfile({
        avatar_path: path,
      });

      if (previousPath && previousPath !== path) {
        try {
          await this.objectStorageService.remove(previousPath);
        } catch (error) {
          console.warn('Failed to remove previous avatar from storage:', error);
        }
      }

      await this.setProfileState(nextProfile);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to upload avatar.';
      this.uploadError.set(message);
      throw error;
    } finally {
      this.uploading.set(false);
    }
  }

  private async loadProfile(): Promise<void> {
    const client = this.authService.getClient();
    const user = this.authService.user();

    if (!client || !user) return;

    this.loading.set(true);
    this.uploadError.set('');

    try {
      const { data, error } = await client
        .from('profiles')
        .select('id, email, display_name, avatar_path')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;

      const profile = data
        ? (data as ProfileRow)
        : await this.upsertProfile({
            avatar_path: null,
            display_name: null,
            email: user.email ?? null,
          });

      await this.setProfileState(profile);
    } catch (error) {
      console.error('Failed to load profile:', error);
      this.profile.set({
        avatarPath: null,
        avatarUrl: null,
        displayName: null,
        email: user.email ?? null,
        id: user.id,
      });
    } finally {
      this.loading.set(false);
    }
  }

  private async setProfileState(profile: ProfileRow): Promise<void> {
    const avatarUrl = profile.avatar_path
      ? await this.objectStorageService.createSignedUrl(profile.avatar_path)
      : null;

    this.profile.set({
      avatarPath: profile.avatar_path,
      avatarUrl,
      displayName: profile.display_name,
      email: profile.email,
      id: profile.id,
    });
  }

  private async upsertProfile(input: {
    avatar_path?: string | null;
    display_name?: string | null;
    email?: string | null;
  }): Promise<ProfileRow> {
    const client = this.authService.getClient();
    const user = this.authService.user();

    if (!client || !user) {
      throw new Error('Authentication required');
    }

    const { data, error } = await client
      .from('profiles')
      .upsert({
        avatar_path: input.avatar_path,
        display_name: input.display_name,
        email: input.email ?? user.email ?? null,
        id: user.id,
      })
      .select('id, email, display_name, avatar_path')
      .single();

    if (error) throw error;
    return data as ProfileRow;
  }
}
