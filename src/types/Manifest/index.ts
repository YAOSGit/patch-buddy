import { z } from 'zod';

export const PatchEntrySchema = z.object({
	id: z.string(),
	name: z.string(),
	enabled: z.boolean().default(true),
	status: z.enum(['active', 'disabled', 'conflicted']),
	originalHash: z.string(),
	createdAt: z.string().datetime(),
});

export const FileEntrySchema = z.object({
	targetPath: z.string(),
	patches: z.array(PatchEntrySchema),
});

export const ManifestSchema = z.object({
	files: z.record(z.string(), FileEntrySchema),
});

export type PatchEntry = z.infer<typeof PatchEntrySchema>;
export type FileEntry = z.infer<typeof FileEntrySchema>;
export type Manifest = z.infer<typeof ManifestSchema>;
