"use client";
import Image from "next/image";

import type { ProjectData, Message } from "@customTypes/data";

import useProjectData from "@hooks/useProjectData";
import useStateObj from "@hooks/useStateObj";
import useTheme from "@hooks/useTheme";

import { Panel, Button } from "@components/common_elements";
import Categories from "@components/categories";
import Groups from "@components/groups";
import MessageBar from "@components/message";
import { ImportModal } from "@components/import_export";

import getIcon, { initializeIcons } from "./Icons";
import * as ctx from "./project_context";
import Generate from "./Generator";
import defaultProject from "./default.json";

initializeIcons();

export default function Home() {
    const toggleTheme = useTheme();

    const messageState = useStateObj({
        visible: false,
        severity: "Error",
        message: "Test message.",
    } as Message);

    const project = useProjectData(defaultProject as ProjectData);

    const resultState = useStateObj(
        `# Categories
Each category contains a comma- or semicolon-separated list of letters or letter combinations. Any occurrence of the category's label in the word structure will be replaced by a random item from the list.

# Structure
This is where the categories defined above can be combined to form words. These structure elements may contain labels of categories and labels of other structure elements.
There are four types:
- Groups: Intended for groups of categories that don't form a whole syllable yet
- Syllable: These groups do form complete syllables
- Syllable groups: Used for combining syllables and other groups and categories wthout forming a complete word
- Word: A complete set of rules that define what a word is. 

There needs to be at least one definition of a word and at least one category for the generator to work. The other group types are optional.`,
    );

    const importModalState = useStateObj(false);

    const handleClickGenerate = () => {
        const [res, msgs] = Generate(project.value);
        msgs.forEach((m) => console.log(`${m.severity}: ${m.message}`));
        console.log(res);
        resultState.set(res);
        const errors = msgs
            .filter((m) => m.severity === "Error")
            .map((m) => m.message)
            .join(". ");
        const warns = msgs
            .filter((m) => m.severity === "Warning")
            .map((m) => m.message)
            .join(". ");

        if (errors !== "") messageState.set({ visible: true, severity: "Error", message: errors });
        else if (warns !== "") messageState.set({ visible: true, severity: "Warning", message: warns });
    };

    // Make path to logo relative when exporting
    const logoSrcPrefix = process.env.DEV_BUILD && process.env.DEV_BUILD === "1" ? "/" : "./";

    return (
        <ctx.MessageContext.Provider value={messageState}>
            <ctx.ProjectContext.Provider value={project}>
                <MessageBar />
                <div className="flex flex-col items-center justify-start bg-solar-lighter font-sans dark:bg-solar-darker text-solar-darker dark:text-solar-lighter">
                    <header className="flex flex-row w-full min-h-[10vh] max-h-[10vh] py-8 px-8 items-center justify-between bg-solar-lighter dark:bg-solar-darker">
                        <div className="flex flex-row gap-6 items-center w-[300px]">
                            <Image
                                className="dark:invert h-[6vh] w-auto"
                                src={`${logoSrcPrefix}lexiforge.svg`}
                                alt="LexiForge Logo"
                                width={512}
                                height={512}
                                priority
                            />
                            <h1 className="text-xl xl:text-5xl font-extrabold [font-variant:small-caps] text-solar-darker dark:text-solar-lighter">
                                LexiForge
                            </h1>
                        </div>
                        <ctx.ModalContext.Provider value={importModalState}>
                            <ImportModal />
                        </ctx.ModalContext.Provider>
                        <div className="flex flex-row gap-1 xl:gap-4">
                            <Button
                                label={{ icon: getIcon("file", true) }}
                                customStyle="text-md xl:text-3xl"
                                hasBg
                                onclick={() => importModalState.set(true)}
                            />
                            <Button
                                label={{ icon: getIcon("circle-half-stroke", true) }}
                                customStyle="text-md xl:text-3xl"
                                hasBg
                                onclick={() => toggleTheme()}
                            />
                        </div>
                    </header>
                    <main className="flex w-full overflow-scroll xl:overflow-hidden xl:flex-row flex-col gap-2 items-center justify-start h-[90vh] pb-4 px-4">
                        <section className="flex flex-col justify-start items-center xl:h-[85vh] xl:overflow-scroll rounded-lg w-full xl:w-[40vw]  gap-2">
                            <Panel title="Categories">
                                <Categories />
                            </Panel>
                            <Panel title="Structure">
                                <Groups />
                            </Panel>
                        </section>

                        <Panel title="Output" style="grow h-[85vh]">
                            <div className="flex flex-col w-full xl:flex-row gap-2 justify-start items-center">
                                <div className="flex flex-row gap-2 w-full xl:w-auto">
                                    <label className="flex flex-row justify-center gap-2 px-4 py-2 w-[50%] xl:w-auto bg-solar-lighter dark:bg-solar-darker rounded-lg border border-solar-green dark:border-solar-blue">
                                        Length
                                        <input
                                            type="number"
                                            value={project.value.outputLength}
                                            min="1"
                                            max="1000"
                                            onChange={(e) =>
                                                project.set({
                                                    ...project.value,
                                                    outputLength: Math.max(
                                                        1,
                                                        Math.min(parseInt(e.currentTarget.value), 1000),
                                                    ),
                                                })
                                            }
                                            className="px-2 bg-solar-light dark:bg-solar-dark"
                                        />
                                    </label>
                                    <label className="flex flex-row justify-center gap-2 px-4 py-2 w-[50%] xl:w-auto bg-solar-lighter dark:bg-solar-darker rounded-lg has-checked:font-bold has-checked:border border-solar-green dark:border-solar-blue">
                                        Use punctuation
                                        <input
                                            type="checkbox"
                                            checked={project.value.usePunctuation}
                                            onChange={(e) =>
                                                project.set({
                                                    ...project.value,
                                                    usePunctuation: e.currentTarget.checked,
                                                })
                                            }
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                                <Button
                                    label={{ label: "Generate" }}
                                    hasBg
                                    onclick={handleClickGenerate}
                                    customStyle="w-full xl:w-auto"
                                />
                            </div>
                            <div className="whitespace-pre-wrap overflow-scroll rounded-lg p-4 my-2 w-full min-h-[11.2rem] bg-solar-lighter dark:bg-solar-darker border border-solar-green dark:border-solar-blue">
                                {resultState.value}
                            </div>
                        </Panel>
                    </main>
                </div>
            </ctx.ProjectContext.Provider>
        </ctx.MessageContext.Provider>
    );
}
