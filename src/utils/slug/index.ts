export function toSlug(filePath: string): string {
	return filePath
		.replace(/\\/g, '/')
		.replace(/^\.\//, '')
		.replace(/^\//, '')
		.replace(/\//g, '-');
}
