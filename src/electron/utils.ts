import { ipcMain, WebContents, WebFrameMain } from "electron";
import { getUIPath } from "./pathResolver.js";
import { pathToFileURL } from "url";

export function isDev(): boolean {
	return process.env.NODE_ENV === "development";
}

export function ipcMainHandle<Key extends keyof EventPayloadMapping>(
	key: Key,
	handler: () => EventPayloadMapping[Key] | Promise<EventPayloadMapping[Key]>
) {
	ipcMain.handle(key, (event) => {
		if (!event.senderFrame) {
			throw new Error("senderFrame is null (renderer destroyed or navigated)");
		}
		validateEventFrame(event.senderFrame);
		return handler();
	});
}
export function ipWebContentsSend<Key extends keyof EventPayloadMapping>(
	key: Key,
	webContents: WebContents,
	payload: EventPayloadMapping[Key]
) {
	webContents.send(key, payload);
}

//You can furtherly validate this if you want to user some routing...
export function validateEventFrame(frame: WebFrameMain) {
	console.log(frame.url);
	if (isDev() && new URL(frame.url).host === "localhost:5123") {
		return;
	}
	if (frame.url !== pathToFileURL(getUIPath()).toString()) {
		throw new Error("Malicious event");
	}
}
