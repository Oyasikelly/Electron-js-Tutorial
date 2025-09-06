import { app, BrowserWindow } from "electron";
import * as path from "path";
import { ipcMainHandle, isDev } from "./utils.js";
import { getStaticData, pollResources } from "./resourceManager.js";
import { getPreloadPath, getUIPath } from "./pathResolver.js";

let mainWindow: BrowserWindow | null = null;

app.on("ready", () => {
	mainWindow = new BrowserWindow({
		webPreferences: {
			preload: getPreloadPath(),
		},
	});

	// Load the index.html from your React build

	if (isDev()) {
		mainWindow.loadURL("http://localhost:5123");
	} else {
		mainWindow.loadFile(getUIPath());
	}
	mainWindow.on("closed", () => {
		mainWindow = null;
	});
	pollResources(mainWindow);

	ipcMainHandle("getStaticData", () => getStaticData());
});
