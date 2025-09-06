declare module "check-disk-space" {
	export default function checkDiskSpace(
		path: string
	): Promise<{ diskPath: string; free: number; size: number }>;
}
