import { IpcRendererEvent } from "electron";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
	subscribeStatistics: (callback) => {
		return ipcOn("statistics", (stats: Statistics) => callback(stats));
	},
	getStaticData: (): Promise<EventPayloadMapping["getStaticData"]> =>
		ipcInvoke("getStaticData"),
} satisfies Window["electron"]);

function ipcInvoke<Key extends keyof EventPayloadMapping>(
	key: Key
): Promise<EventPayloadMapping[Key]> {
	return ipcRenderer.invoke(key);
}

function ipcOn<Key extends keyof EventPayloadMapping>(
	key: Key,
	callback: (payload: EventPayloadMapping[Key]) => void
) {
	const cb = (_: IpcRendererEvent, payload: EventPayloadMapping[Key]) =>
		callback(payload);
	ipcRenderer.on(key, cb);
	return () => ipcRenderer.off(key, cb);
}
