import React, { MouseEventHandler } from "react";
import { createPortal } from "react-dom";

import type { ProjectData, Group, GroupType, GroupRelation } from "@customTypes/data";
import type { InputEvent, SelectEvent } from "@customTypes/event";

import useStateObj from "@hooks/useStateObj";

import getIcon from "@/app/Icons";
import { ProjectContext, ModalContext, CurrentCategory } from "@/app/project_context";

import { Button, Modal } from "./common_elements";

export function GroupItem({ idx }: { idx: number }) {
    const project = React.useContext(ProjectContext);
    const modalOpen = React.useContext(ModalContext);
    const currentCategory = React.useContext(CurrentCategory);

    const group = project.value.groups.filter((item) => item.id === idx).at(0);
    if (group === undefined) return null;

    const label = group.label;

    const handleClickEdit = () => {
        modalOpen.set(true);
        currentCategory.set(idx);
    };

    const handleDelete = () => {
        project.set({ ...project.value, groups: project.value.groups.filter((i) => i.id !== idx) });
    };

    const wordDefs = project.value.groups.filter((i) => i.type === "word");
    const deletable = wordDefs.length === 1 && wordDefs.filter((i) => i.id === idx).at(0)?.type === "word";

    return (
        <div className="flex flex-row justify-between items-center px-8 py-0 w-full cursor-default hover:bg-solar-lighter dark:hover:bg-solar-darker">
            <span>
                {label}: <p className="inline">{group.name}</p>
            </span>
            <span>
                <Button
                    isCompact
                    label={{ icon: getIcon("pen-to-square", true) }}
                    onclick={handleClickEdit}
                    customStyle="hover:text-solar-green hover:dark:text-solar-blue"
                />
                <Button
                    label={{ icon: getIcon("trash", true) }}
                    onclick={handleDelete}
                    customStyle={`hover:text-solar-red ${deletable ? "invisible" : "visible"}`}
                />
            </span>
        </div>
    );
}

function getCombinations(arr: string[]) {
    const res = [];
    const total = Math.pow(2, arr.length);

    for (let i = 1; i < total; i++) {
        const comb = [];
        for (let j = 0; j < arr.length; j++) {
            if (i & (1 << j)) {
                comb.push(arr[j]);
            }
        }
        res.push(comb);
    }
    return res;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function calculateCartesianProduct(arrayA: any[], arrayB: any[]): any[][] {
    const finalProduct = [];

    for (let i = 0; i < arrayA.length; i++) {
        if (!arrayB) {
            finalProduct.push([arrayA[i]]);
            continue;
        }

        for (let j = 0; j < arrayB.length; j++) {
            if (Array.isArray(arrayA[i])) {
                finalProduct.push([...arrayA[i], arrayB[j]]);
            } else {
                finalProduct.push([arrayA[i], arrayB[j]]);
            }
        }
    }

    return finalProduct;
}

function cartesian(...arrayOfArrays: any[][]): any[][] | never {
    if (!Array.isArray(arrayOfArrays)) {
        throw new TypeError("Please, send an array.");
    }

    const [arrayA, arrayB, ...restOfArrays] = arrayOfArrays;
    const finalProduct = calculateCartesianProduct(arrayA, arrayB);

    if (restOfArrays.length) {
        return cartesian(finalProduct, ...restOfArrays);
    }

    return finalProduct;
}

export function GroupModal({
    idx,
    isOpen,
    onClose,
}: {
    idx: number;
    isOpen: boolean;
    onClose: MouseEventHandler<HTMLButtonElement>;
}) {
    const project = React.useContext(ProjectContext);
    const newProjectData = useStateObj({} as ProjectData);
    const possibleOutputs = useStateObj("");
    const isContentValid = useStateObj(true);

    /* eslint-disable react-hooks/set-state-in-effect */
    React.useEffect(() => {
        newProjectData.set(JSON.parse(JSON.stringify(project.value)));
    }, [project.value]);

    if (!isOpen) return null;
    const optionFontFamily = {
        fontFamily: "Monospace",
        fontSize: "1.2em",
    };

    if (Object.keys(newProjectData.value).length === 0) {
        newProjectData.set(JSON.parse(JSON.stringify(project.value)));
    }

    const labels = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

    const labelTaken = (label: string) => {
        const catsWithLabel = project.value.categories.filter((c) => c.label === label);
        const groupsWithLabel = project.value.groups.filter((g) => g.label === label);
        return catsWithLabel.length + groupsWithLabel.length > 0;
    };

    // const cartesian: string[][][] = (...a: string[][][]) => a.reduce((a, b) => a.flatMap(d => b.map(e => [d, e].flat())));

    const updateOutputVariants = () => {
        const group = newProjectData.value.groups.filter((item) => item.id === idx)[0];
        const labelList = [...group.content];

        let possibilities: string[] = [];

        if (group.relation === "XOR") {
            const categories = labelList
                .map((label) => project.value.categories.filter((item) => item.label === label).at(0))
                .filter((item) => item !== undefined);
            if (categories.length === 0) {
                possibleOutputs.set("None");
                return;
            }
            for (const c of categories) {
                const catContent = c.content.split(/[\s,;]+/);
                possibilities = possibilities.concat(catContent);
            }
        } else if (group.relation === "OR") {
            const combos = getCombinations(labelList);
            for (const combo of combos) {
                const categories = combo
                    .map((label) => project.value.categories.filter((item) => item.label === label).at(0))
                    .filter((item) => item !== undefined);
                if (categories.length === 0) {
                    possibleOutputs.set("None");
                    return;
                }
                const catContents = categories.map((item) => item.content.split(/[\s,;]+/));
                const allCombos = cartesian(...catContents);
                possibilities = possibilities.concat(allCombos.map((str) => str.join("")));
            }
        } else if (group.relation === "AND") {
            const categories = labelList
                .map((label) => project.value.categories.filter((item) => item.label === label).at(0))
                .filter((item) => item !== undefined);
            if (categories.length === 0) {
                possibleOutputs.set("None");
                return;
            }
            const catContents = categories.map((item) => item.content.split(/[\s,;]+/));
            const allCombos = cartesian(...catContents);
            possibilities = possibilities.concat(allCombos.map((str) => str.join("")));
        }

        let additional = 0;

        if (possibilities.length > 100) {
            additional = possibilities.length - 100;
            const startIdx = Math.floor(Math.random() * (possibilities.length - 100 + 1));
            possibilities = possibilities.slice(startIdx, startIdx + 100);
        }

        if (possibilities.length === 0) possibleOutputs.set("None");
        else {
            let result = possibilities.join(", ");
            if (additional > 0) result += ` and ${additional} more`;
            possibleOutputs.set(result);
        }
    };

    const handleOnChange = (e: InputEvent | SelectEvent) => {
        let newVal = e.currentTarget.value;
        const tempData = { ...newProjectData.value };
        const target = e.currentTarget.name;

        if (target.includes("groupLabel")) {
            tempData.groups.filter((item) => item.id === idx)[0].label = newVal;
        } else if (target.includes("groupName")) {
            tempData.groups.filter((item) => item.id === idx)[0].name = newVal.replace(/[^\w_\ |&,;()]/g, "");
        } else if (target.includes("groupContent")) {
            newVal = newVal.replace(/[^\w_\ ,;]/g, "");
            tempData.groups.filter((item) => item.id === idx)[0].content = newVal;

            const splitContent = newVal.split(/[,;\ ]+/g).filter((s) => s !== "");
            const concatContent = newVal.replace(/[,;\ ]+/g, "");

            console.log("splitContent:");
            console.log(splitContent);
            console.log("concatContent:");
            console.log(concatContent);

            if (splitContent.length !== concatContent.length) isContentValid.set(false);
            else isContentValid.set(true);
        } else if (target.includes("groupType")) {
            tempData.groups.filter((item) => item.id === idx)[0].type = newVal as GroupType;
        } else if (target.includes("groupRel")) {
            tempData.groups.filter((item) => item.id === idx)[0].relation = newVal as GroupRelation;
        }

        newProjectData.set(tempData);
        updateOutputVariants();
    };

    return createPortal(
        <>
            {Object.keys(newProjectData.value).length > 0 && (
                <Modal
                    title="Edit Group"
                    style="max-w-[95vw]! min-h-[95vh]! xl:max-w-[50vw]! xl:min-h-[80vh]! border border-solar-green"
                >
                    <fieldset className="flex flex-row justify-center xl:justify-start items-center gap-2 xl:px-4 py-2 pb-4 w-full bg-solar-lighter dark:bg-solar-darker border border-solar-green dark:border-solar-blue rounded-lg">
                        <legend>Group Name</legend>

                        <select
                            name={"groupLabel" + idx}
                            value={newProjectData.value.groups.filter((item) => item.id === idx).at(0)?.label ?? "None"}
                            onChange={handleOnChange}
                            className="rounded-l-lg px-3 py-2 w-[15%] xl:w-auto font-sans bg-solar-light dark:bg-solar-dark"
                        >
                            <optgroup style={optionFontFamily}>
                                {labels.map((c, i) => (
                                    <option key={i} value={c} disabled={labelTaken(c)}>
                                        {c}
                                    </option>
                                ))}
                            </optgroup>
                        </select>

                        <input
                            type="text"
                            name={"groupName" + idx}
                            value={newProjectData.value.groups.filter((item) => item.id === idx).at(0)?.name ?? "None"}
                            onChange={handleOnChange}
                            className="rounded-r-lg px-3 py-2 w-[75%] xl:grow font-sans bg-solar-light dark:bg-solar-dark"
                        />
                    </fieldset>
                    <div className="flex flex-col xl:flex-row gap-2 w-full">
                        <fieldset className="grid grid-cols-2 xl:flex xl:flex-row xl:justify-start xl:items-center gap-2 px-4 py-2 pb-4 w-full overflow-x-auto xl:overflow-x-hidden xl:w-[50%] bg-solar-lighter dark:bg-solar-darker border border-solar-green dark:border-solar-blue rounded-lg">
                            <legend>Type</legend>
                            <label className="flex justify-center items-center has-checked:font-bold has-checked:border has-checked:border-solar-green dark:has-checked:border-solar-blue px-4 py-1 w-full h-full rounded-lg bg-solar-light dark:bg-solar-dark">
                                <input
                                    type="radio"
                                    id="Group"
                                    name="groupType"
                                    value="group"
                                    checked={
                                        newProjectData.value.groups.filter((item) => item.id === idx).at(0)?.type ===
                                        "group"
                                    }
                                    onChange={handleOnChange}
                                    className="hidden"
                                />
                                Group
                            </label>
                            <label className="flex justify-center items-center has-checked:font-bold has-checked:border has-checked:border-solar-green dark:has-checked:border-solar-blue px-4 py-1 w-full h-full rounded-lg bg-solar-light dark:bg-solar-dark">
                                <input
                                    type="radio"
                                    id="Syllable"
                                    name="groupType"
                                    value="syllable"
                                    checked={
                                        newProjectData.value.groups.filter((item) => item.id === idx).at(0)?.type ===
                                        "syllable"
                                    }
                                    onChange={handleOnChange}
                                    className="hidden"
                                />
                                Syllable
                            </label>
                            <label className="flex justify-center items-center has-checked:font-bold has-checked:border has-checked:border-solar-green dark:has-checked:border-solar-blue px-4 py-1 w-full h-full rounded-lg bg-solar-light dark:bg-solar-dark">
                                <input
                                    type="radio"
                                    id="SyllGroup"
                                    name="groupType"
                                    value="syllGroup"
                                    checked={
                                        newProjectData.value.groups.filter((item) => item.id === idx).at(0)?.type ===
                                        "syllGroup"
                                    }
                                    onChange={handleOnChange}
                                    className="hidden"
                                />
                                Syllable Group
                            </label>
                            <label className="flex justify-center items-center has-checked:font-bold has-checked:border has-checked:border-solar-green dark:has-checked:border-solar-blue px-4 py-1 w-full h-full rounded-lg bg-solar-light dark:bg-solar-dark">
                                <input
                                    type="radio"
                                    id="Word"
                                    name="groupType"
                                    value="word"
                                    checked={
                                        newProjectData.value.groups.filter((item) => item.id === idx).at(0)?.type ===
                                        "word"
                                    }
                                    onChange={handleOnChange}
                                    className="hidden"
                                />
                                Word
                            </label>
                        </fieldset>
                        <fieldset className="flex flex-row justify-around items-center gap-2 px-4 py-2 pb-4 w-[100%] xl:w-[50%] bg-solar-lighter dark:bg-solar-darker border border-solar-green dark:border-solar-blue rounded-lg">
                            <legend>Relation</legend>
                            <label className="flex justify-center items-center has-checked:font-bold has-checked:border has-checked:border-solar-green dark:has-checked:border-solar-blue px-4 py-1 w-[30%] h-full rounded-lg bg-solar-light dark:bg-solar-dark">
                                <input
                                    type="radio"
                                    id="relXOR"
                                    name="groupRel"
                                    value="XOR"
                                    checked={
                                        newProjectData.value.groups.filter((item) => item.id === idx).at(0)
                                            ?.relation === "XOR"
                                    }
                                    onChange={handleOnChange}
                                    className="hidden"
                                />
                                XOR
                            </label>
                            <label className="flex justify-center items-center has-checked:font-bold has-checked:border has-checked:border-solar-green dark:has-checked:border-solar-blue px-4 py-1 w-[30%] h-full rounded-lg bg-solar-light dark:bg-solar-dark">
                                <input
                                    type="radio"
                                    id="relOR"
                                    name="groupRel"
                                    value="OR"
                                    checked={
                                        newProjectData.value.groups.filter((item) => item.id === idx).at(0)
                                            ?.relation === "OR"
                                    }
                                    onChange={handleOnChange}
                                    className="hidden"
                                />
                                OR
                            </label>
                            <label className="flex justify-center items-center has-checked:font-bold has-checked:border has-checked:border-solar-green dark:has-checked:border-solar-blue px-4 py-1 w-[30%] h-full rounded-lg bg-solar-light dark:bg-solar-dark">
                                <input
                                    type="radio"
                                    id="relAND"
                                    name="groupRel"
                                    value="AND"
                                    checked={
                                        newProjectData.value.groups.filter((item) => item.id === idx).at(0)
                                            ?.relation === "AND"
                                    }
                                    onChange={handleOnChange}
                                    className="hidden"
                                />
                                AND
                            </label>
                        </fieldset>
                    </div>
                    <fieldset className="flex flex-row justify-center items-center gap-2 px-4 py-2 pb-4 w-full bg-solar-lighter dark:bg-solar-darker border border-solar-green dark:border-solar-blue rounded-lg">
                        <legend>Content</legend>
                        <input
                            type="text"
                            name={"groupContent" + idx}
                            value={
                                newProjectData.value.groups.filter((item) => item.id === idx).at(0)?.content ?? "None"
                            }
                            onChange={handleOnChange}
                            className="rounded-lg px-3 py-2 grow font-sans bg-solar-light dark:bg-solar-dark"
                        />
                    </fieldset>

                    {!isContentValid.value && (
                        <p className="px-4 pb-4 italic text-solar-red">
                            Labels must be separated by commas or semicolons.
                        </p>
                    )}

                    <span>
                        <Button
                            label={{ label: "Cancel" }}
                            onclick={(e) => {
                                newProjectData.set({} as ProjectData);
                                onClose(e);
                            }}
                        />
                        <Button
                            label={{ label: "Save" }}
                            onclick={(e) => {
                                if (isContentValid.value) {
                                    project.set(newProjectData.value);
                                    newProjectData.set({} as ProjectData);
                                    onClose(e);
                                }
                            }}
                            hasBg
                        />
                        <Button
                            label={{ label: "Delete" }}
                            onclick={(e) => {
                                project.set({
                                    ...project.value,
                                    categories: project.value.groups.filter((item) => item.id !== idx),
                                });
                                newProjectData.set({} as ProjectData);
                                onClose(e);
                            }}
                            customStyle="text-solar-red hover:underline"
                        />
                    </span>
                </Modal>
            )}
        </>,
        document.body,
    );
}

export default function Groups() {
    const project = React.useContext(ProjectContext);
    const modalOpen = useStateObj(false);
    const currentGroup = useStateObj(0);
    const nextID = useStateObj(100);

    const getNextAvailableLabel = () => {
        const labels = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

        for (const c of labels) {
            const catsWithLabel = project.value.categories.filter((cat) => cat.label === c);
            const groupsWithLabel = project.value.groups.filter((g) => g.label === c);
            if (catsWithLabel.length === 0 && groupsWithLabel.length === 0) return c;
        }

        return "";
    };

    const handleAddGroup = (grType: GroupType) => {
        const newGroup: Group = {
            id: nextID.value,
            label: getNextAvailableLabel(),
            name: "New Group",
            type: grType,
            relation: "AND",
            content: "",
        };

        project.set({ ...project.value, groups: [...project.value.groups, newGroup] });
        nextID.set(nextID.value + 1);
    };

    React.useEffect(() => {
        console.log("Current Form Data:");
        console.log(project.value);
    }, [project.value]);

    const groups = project.value.groups.filter((item) => item.type === "group");
    const syllables = project.value.groups.filter((item) => item.type === "syllable");
    const syllGroups = project.value.groups.filter((item) => item.type === "syllGroup");
    const words = project.value.groups.filter((item) => item.type === "word");

    const groupElems = groups.map((item) => <GroupItem key={item.id} idx={item.id} />);
    const syllElems = syllables.map((item) => <GroupItem key={item.id} idx={item.id} />);
    const syllGrElems = syllGroups.map((item) => <GroupItem key={item.id} idx={item.id} />);
    const wordElems = words.map((item) => <GroupItem key={item.id} idx={item.id} />);

    return (
        <ModalContext.Provider value={modalOpen}>
            <CurrentCategory.Provider value={currentGroup}>
                <hr className="w-full border-2 text-solar-darker" />
                <h2 className="px-2 py-1 font-bold">Groups</h2>
                {groupElems}
                <div className="flex justify-center items-center w-full">
                    <Button
                        label={{ icon: getIcon("plus", true) }}
                        onclick={() => handleAddGroup("group")}
                        hasBg
                        isCompact
                        customStyle="px-4 py-1"
                    />
                </div>
                <hr className="w-full border-2 text-solar-darker" />
                <h2 className="px-2 font-bold">Syllables</h2>
                {syllElems}
                <div className="flex justify-center items-center w-full">
                    <Button
                        label={{ icon: getIcon("plus", true) }}
                        onclick={() => handleAddGroup("syllable")}
                        hasBg
                        isCompact
                        customStyle="px-4 py-1"
                    />
                </div>
                <hr className="w-full border-2 text-solar-darker" />
                <h2 className="px-2 font-bold">Syllable Groups</h2>
                {syllGrElems}
                <div className="flex justify-center items-center w-full">
                    <Button
                        label={{ icon: getIcon("plus", true) }}
                        onclick={() => handleAddGroup("syllGroup")}
                        hasBg
                        isCompact
                        customStyle="px-4 py-1"
                    />
                </div>
                <hr className="w-full border-2 text-solar-darker" />
                <h2 className="px-2 font-bold">Words</h2>
                {wordElems}
                <div className="flex justify-center items-center w-full">
                    <Button
                        label={{ icon: getIcon("plus", true) }}
                        onclick={() => handleAddGroup("word")}
                        hasBg
                        isCompact
                        customStyle="px-4 py-1"
                    />
                </div>
                <GroupModal idx={currentGroup.value} isOpen={modalOpen.value} onClose={() => modalOpen.set(false)} />
            </CurrentCategory.Provider>
        </ModalContext.Provider>
    );
}
