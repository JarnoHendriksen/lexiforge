"use client";
import Image from "next/image";
import React from "react";

import Generate from "./Generator";

import { isValidFormData } from "./types";
import type * as type from "./types";
import getIcon, { initializeIcons } from "./Icons";
import * as ctx from "./project_context";

import { Panel, Button } from "./components/common_elements";
import Categories from "./components/categories";
import Groups from "./components/groups";
import MessageBar from "./components/message";

import defaultProject from "./default.json";

function downloadProject(prjName: string, src: string, setMessage: type.StateSetFn<type.Message>) {
    if (isValidFormData(JSON.parse(src))) {
        const link = document.createElement("a");
        link.href = "data:text/plain;charset=utf-8," + encodeURIComponent(src);
        link.download = prjName + ".json";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } else {
        console.log("ERROR: Invalid Project file");
        console.log(JSON.parse(src));
        setMessage({ visible: true, severity: "Error", message: "Invalid project file." });
    }
}

initializeIcons();

export default function Home() {
    const [theme, setTheme] = React.useState("light");
    const nextTheme = theme === "light" ? "dark" : "light";

    const messageState = React.useState({
        visible: false,
        severity: "Error",
        message: "Test message.",
    } as type.Message);
    const [message, setMessage] = messageState;

    /* eslint-disable react-hooks/set-state-in-effect */
    React.useEffect(() => {
        if (window?.matchMedia) {
            if (window?.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark");
        }
    }, []);

    React.useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    const formState = React.useState(defaultProject as type.ProjectData);
    const [formData, setFormData] = formState;

    const [result, setResult] = React.useState("");

    const handleClickGenerate = () => {
        const res = Generate(formData);
        console.log(res);
        setResult(res);
    };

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
                    setFormData(newFormData);
                } else {
                    console.log("ERROR: Invalid Project file");
                    setMessage({ visible: true, severity: "Error", message: "Invalid project file." });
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
                setFormData(newFormData);
            } else {
                console.log("ERROR: Invalid Project file.");
                setMessage({ visible: true, severity: "Error", message: "Invalid project file." });
            }
        }
    };

    return (
        <ctx.ThemeContext.Provider value={theme}>
            <ctx.MessageContext.Provider value={messageState}>
                <MessageBar />
                <div className="flex flex-col items-center justify-start bg-solar-lighter font-sans dark:bg-solar-darker">
                    <header className="flex flex-row w-full min-h-[10vh] max-h-[10vh] py-8 px-8 items-center justify-between bg-solar-lighter dark:bg-solar-darker">
                        <div className="flex flex-row gap-6 items-center w-[300px]">
                            <Image
                                className="dark:invert h-[6vh] w-auto"
                                src="/lexiforge.svg"
                                alt="LexiForge Logo"
                                width={512}
                                height={512}
                                priority
                            />
                            <h1 className="text-3xl xl:text-5xl font-extrabold [font-variant:small-caps] text-solar-darker dark:text-solar-lighter">
                                LexiForge
                            </h1>
                        </div>
                        <div className="flex flex-row gap-4">
                            <Button
                                label={{ icon: getIcon("file-import", true) }}
                                customStyle="text-3xl hidden xl:block"
                                hasBg
                                onclick={() => handleFileUpload()}
                            />
                            <Button
                                label={{ icon: getIcon("download", true) }}
                                customStyle="text-3xl hidden xl:block"
                                hasBg
                                onclick={() => downloadProject("Test", JSON.stringify(formData, null, 4), setMessage)}
                            />
                            <Button
                                label={{ icon: getIcon("circle-half-stroke", true) }}
                                customStyle="text-3xl"
                                hasBg
                                onclick={() => setTheme(nextTheme)}
                            />
                        </div>
                    </header>
                    <main className="flex w-full overflow-scroll xl:overflow-hidden xl:flex-row flex-col gap-2 items-center justify-start h-[90vh] pb-4 px-4">
                        <ctx.ProjectContext.Provider value={formState}>
                            <section className="flex flex-col justify-start items-center xl:h-[85vh] xl:overflow-scroll rounded-lg w-full xl:w-[40vw]  gap-2">
                                <Panel title="Import/Export" styleClasses="xl:hidden">
                                    <div className="flex flex-row justify-center items-center gap-2">
                                        <Button
                                            label={{ icon: getIcon("file-import", true), label: "Import JSON" }}
                                            customStyle="text-xl"
                                            hasBg
                                            isCompact
                                            onclick={() => handleFileUpload()}
                                        />
                                        <Button
                                            label={{ icon: getIcon("download", true), label: "Export Project" }}
                                            customStyle="text-xl"
                                            hasBg
                                            isCompact
                                            onclick={() =>
                                                downloadProject("Test", JSON.stringify(formData, null, 4), setMessage)
                                            }
                                        />
                                    </div>
                                </Panel>
                                <Panel title="Categories">
                                    <Categories />
                                </Panel>
                                <Panel title="Structure">
                                    <Groups />
                                </Panel>
                                {/* <Panel title="Settings">
                        <SettingsPanel />
                    </Panel> */}
                            </section>
                        </ctx.ProjectContext.Provider>
                        <Panel title="Output" styleClasses="grow h-[85vh]">
                            <div className="flex flex-row justify-start items-center">
                                <Button label={{ label: "Generate" }} hasBg onclick={handleClickGenerate} />
                                <label>
                                    Length
                                    <input
                                        type="number"
                                        value={formData.outputLength}
                                        min="1"
                                        max="1000"
                                        onChange={(e) =>
                                            setFormData({ ...formData, outputLength: parseInt(e.currentTarget.value) })
                                        }
                                    />
                                </label>
                            </div>
                            <div className="overflow-scroll rounded-lg p-4 my-2 bg-solar-lighter dark:bg-solar-darker">
                                {result}
                            </div>
                        </Panel>
                    </main>
                </div>
            </ctx.MessageContext.Provider>
        </ctx.ThemeContext.Provider>
    );
}
