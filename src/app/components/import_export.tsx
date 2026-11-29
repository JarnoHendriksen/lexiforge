import React from "react";
import sha256 from "js-sha256";

import type { StateSetFn } from "@customTypes/state";
import type { Message } from "@customTypes/data";
import { isValidFormData } from "../types/validation";

import { MessageContext, ModalContext, ProjectContext } from "@/app/project_context";
import getIcon from "@/app/Icons";

import { Panel, Button } from "./common_elements";

function downloadProject(src: string, setMessage: StateSetFn<Message>) {
    if (isValidFormData(JSON.parse(src))) {
        const fileHash = sha256(src).substring(0, 16);
        const link = document.createElement("a");
        link.href = "data:text/plain;charset=utf-8," + encodeURIComponent(src);
        link.download = `lexiforge_project_${fileHash}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } else {
        console.log("ERROR: Invalid Project file");
        console.log(JSON.parse(src));
        setMessage({ visible: true, severity: "Error", message: "Invalid project file." });
    }
}

export function ImportModal() {
    const project = React.useContext(ProjectContext);
    const isOpen = React.useContext(ModalContext);
    const message = React.useContext(MessageContext);

    if (!isOpen.value) return null;

    const handleFileUpload = async () => {
        const userAgent = window.navigator.userAgent;
        const isFirefox = /Firefox/.test(userAgent);
        const isSafari = /safari/i.test(userAgent) && !/Edge/.test(userAgent);
        let content;

        // Firefox and Safari don't support showOpenFilePicker, so we simulate clicking an actual file picker input
        if (isFirefox || isSafari) {
            const filePicker = document.createElement("input");
            filePicker.type = "file";
            filePicker.accept = ".json, .txt";

            filePicker.addEventListener("change", async (ev) => {
                if (ev.currentTarget === null) return;
                const files = (ev.currentTarget as HTMLInputElement).files;
                if (!files) return;
                const file = files.item(0);
                if (!file) return;
                content = await file.text();
                if (!content) return;
                const newFormData = JSON.parse(content);
                if (isValidFormData(newFormData)) {
                    project.set(newFormData);
                    isOpen.set(false);
                } else {
                    console.log("ERROR: Invalid Project file");
                    message.set({ visible: true, severity: "Error", message: "Invalid project file." });
                    isOpen.set(false);
                }
                return;
            });

            document.body.appendChild(filePicker);
            filePicker.click();
            document.body.removeChild(filePicker);
        } else {
            const pickerOpts = {
                types: [
                    {
                        description: "JSON",
                        accept: [".json", ".txt"],
                    },
                ],
                excludeAcceptAllOption: true,
                multiple: false,
            };
            // @ts-expect-error showOpenFilePicker is browser-dependent, and is not recognized by VS Code.
            const [fileHandle] = await window.showOpenFilePicker(pickerOpts);
            const file = await fileHandle.getFile();
            content = await file?.text();
            if (!content) return;
            const newFormData = JSON.parse(content);
            if (isValidFormData(newFormData)) {
                project.set(newFormData);
                isOpen.set(false);
            } else {
                console.log("ERROR: Invalid Project file.");
                message.set({ visible: true, severity: "Error", message: "Invalid project file." });
                isOpen.set(false);
            }
        }
    };

    return (
        <div className="fixed top-0 left-0 right-0 bottom-0 flex flex-row justify-center items-center text-solar-darker dark:text-solar-lighter">
            <Panel title="Import/Export" style="max-w-[80vw]! h-auto! xl:max-w-[25vw]! border border-solar-green">
                <Button
                    label={{ label: "Import project file (.JSON)", icon: getIcon("file-import", true) }}
                    customStyle="text-sm w-full!"
                    hasBg
                    onclick={() => handleFileUpload()}
                />
                <Button
                    label={{ label: "Download project file (.JSON)", icon: getIcon("download", true) }}
                    customStyle="text-sm w-full!"
                    hasBg
                    onclick={() => downloadProject(JSON.stringify(project.value, null, 4), message.set)}
                />
                <Button
                    label={{ label: "Cancel" }}
                    customStyle="text-sm w-full!"
                    hasBg
                    onclick={() => isOpen.set(false)}
                />
            </Panel>
        </div>
    );
}
