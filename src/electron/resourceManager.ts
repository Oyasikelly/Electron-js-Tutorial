import osUtils from "os-utils";
import os from "os";
import checkDiskSpace from "check-disk-space";
import { BrowserWindow } from "electron";
import { ipWebContentsSend } from "./utils.js";

const POLLING_INTERVAL = 500;

export function pollResources(mainWindow: BrowserWindow) {
	setInterval(async () => {
		const cpuUsage = await getCpuUsage();
		const ramUsage = getRamUsage();
		const storageUsage = (await getStorageData()).usage;
		ipWebContentsSend("statistics", mainWindow.webContents, {
			cpuUsage,
			ramUsage,
			storageUsage,
		});
	}, POLLING_INTERVAL);
}

export async function getStaticData() {
	const totalStorage = (await getStorageData()).total;
	const cpuModel = os.cpus()[0].model;
	const totalMemoryGB = Math.floor(osUtils.totalmem() / 1024);

	return {
		totalStorage,
		cpuModel,
		totalMemoryGB,
	};
}

function getCpuUsage(): Promise<number> {
	return new Promise((resolve) => {
		osUtils.cpuUsage(resolve);
	});
}

function getRamUsage() {
	return 1 - osUtils.freememPercentage();
}

async function getStorageData() {
	const { size, free } = await checkDiskSpace("C:\\");
	return {
		total: Math.floor(size / 1_000_000_000),
		usage: 1 - free / size,
	};
}
