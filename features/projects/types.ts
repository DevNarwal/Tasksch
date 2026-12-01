import { type Models } from 'node-appwrite';

export type Project = Models.Row & {
  name: string;
  imageId?: string;
  imageUrl?: string;
  workspaceId: string;
};