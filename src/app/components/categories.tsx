import React, { MouseEventHandler } from "react";
import { createPortal } from "react-dom";

import type { Category, ProjectData } from "@customTypes/data";
import type { InputEvent, SelectEvent } from "@customTypes/event";

import useStateObj from "@hooks/useStateObj";

import getIcon from "@/app/Icons";
import { ProjectContext, ModalContext, CurrentCategory } from "@/app/project_context";

import { Button, Modal } from "./common_elements";

export function CategoryItem({ idx }: { idx: number }) {
    const project = React.useContext(ProjectContext);
    const modalOpen = React.useContext(ModalContext);
    const currentCategory = React.useContext(CurrentCategory);

    const category = project.value.categories.filter((item) => item.id === idx).at(0);
    if (category === undefined) return null;

    const label = category.label;

    const handleClickEdit = () => {
        modalOpen.set(true);
        currentCategory.set(idx);
    };

    const handleDelete = () => {
        project.set({
            ...project.value,
            categories: project.value.categories.filter((i) => i.id !== idx),
        });
    };

    const deletable = project.value.categories.length === 1;

    return (
        <div className="flex flex-row justify-between items-center px-8 py-0 w-full cursor-default hover:bg-solar-lighter dark:hover:bg-solar-darker">
            <span>
                {label}: <p className="inline">{category.name}</p>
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

export function CategoryModal({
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

    const catLabels = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

    const labelTaken = (label: string) => {
        const catsWithLabel = project.value.categories.filter((c) => c.label === label);
        const groupsWithLabel = project.value.groups.filter((g) => g.label === label);
        return catsWithLabel.length + groupsWithLabel.length > 0;
    };

    const handleOnChange = (e: InputEvent | SelectEvent) => {
        const newVal = e.currentTarget.value;
        const tempData = { ...newProjectData.value };
        const target = e.currentTarget.name;

        if (target.includes("catLabel")) {
            tempData.categories.filter((item) => item.id === idx)[0].label = newVal;
        } else if (target.includes("catName")) {
            tempData.categories.filter((item) => item.id === idx)[0].name = newVal.replace(/[^\w_\ ]/g, "");
        } else if (target.includes("catContent")) {
            tempData.categories.filter((item) => item.id === idx)[0].content = newVal.replace(/[^\w_\ ,;]/g, "");
        }

        newProjectData.set(tempData);
    };

    return createPortal(
        <>
            {Object.keys(newProjectData.value).length > 0 && (
                <Modal
                    title="Edit Category"
                    style="max-w-[95vw]! min-h-[95vh]! xl:max-w-[50vw]! xl:min-h-[80vh]! border border-solar-green"
                >
                    <div className="flex flex-col w-full">
                        <fieldset className="flex flex-row justify-start items-center gap-2 px-4 py-2 pb-4 w-full bg-solar-lighter dark:bg-solar-darker border border-solar-green dark:border-solar-blue rounded-lg">
                            <legend>Category Name</legend>

                            <select
                                name={"catLabel" + idx}
                                value={
                                    newProjectData.value.categories.filter((item) => item.id === idx).at(0)?.label ??
                                    "None"
                                }
                                onChange={handleOnChange}
                                className="rounded-l-lg px-3 py-2 w-[25%] xl:w-auto font-sans bg-solar-light dark:bg-solar-dark"
                            >
                                <optgroup style={optionFontFamily}>
                                    {catLabels.map((c, i) => (
                                        <option key={i} value={c} disabled={labelTaken(c)}>
                                            {c}
                                        </option>
                                    ))}
                                </optgroup>
                            </select>

                            <input
                                type="text"
                                name={"catName" + idx}
                                value={
                                    newProjectData.value.categories.filter((item) => item.id === idx).at(0)?.name ??
                                    "None"
                                }
                                onChange={handleOnChange}
                                className="rounded-r-lg px-3 py-2 w-[75%] xl:w-full font-sans bg-solar-light dark:bg-solar-dark"
                            />
                        </fieldset>

                        <fieldset className="flex flex-row justify-center items-center gap-2 px-4 py-2 pb-4 mb-4 w-full bg-solar-lighter dark:bg-solar-darker border border-solar-green dark:border-solar-blue rounded-lg">
                            <legend>Content</legend>
                            <input
                                type="text"
                                name={"catContent" + idx}
                                value={
                                    newProjectData.value.categories.filter((item) => item.id === idx).at(0)?.content ??
                                    "None"
                                }
                                onChange={handleOnChange}
                                className="rounded-lg px-3 py-2 grow font-sans bg-solar-light dark:bg-solar-dark"
                            />
                        </fieldset>
                    </div>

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
                                project.set(newProjectData.value);
                                newProjectData.set({} as ProjectData);
                                onClose(e);
                            }}
                            hasBg
                        />
                        <Button
                            label={{ label: "Delete" }}
                            onclick={(e) => {
                                project.set({
                                    ...project.value,
                                    categories: project.value.categories.filter((item) => item.id !== idx),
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

export default function Categories() {
    const project = React.useContext(ProjectContext);
    const modalOpen = useStateObj(false);
    const currentCategory = useStateObj(0);
    const nextID = useStateObj(10);

    const categories = project.value.categories.map((item) => <CategoryItem key={item.id} idx={item.id} />);

    const getNextAvailableLabel = () => {
        const labels = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

        for (const c of labels) {
            const catsWithLabel = project.value.categories.filter((cat) => cat.label === c);
            const groupsWithLabel = project.value.groups.filter((g) => g.label === c);
            if (catsWithLabel.length === 0 && groupsWithLabel.length === 0) return c;
        }

        return "";
    };

    const handleAddCategory = () => {
        const newCategory: Category = {
            id: nextID.value,
            name: "New Category",
            label: getNextAvailableLabel(),
            content: "",
        };
        project.set({ ...project.value, categories: [...project.value.categories, newCategory] });
        nextID.set(nextID.value + 1);
    };

    return (
        <ModalContext.Provider value={modalOpen}>
            <CurrentCategory.Provider value={currentCategory}>
                {categories}
                <div className="flex justify-center items-center w-full">
                    <Button
                        label={{ icon: getIcon("plus", true) }}
                        onclick={handleAddCategory}
                        hasBg
                        isCompact
                        customStyle="px-4 py-1"
                    />
                </div>
                <CategoryModal
                    idx={currentCategory.value}
                    isOpen={modalOpen.value}
                    onClose={() => modalOpen.set(false)}
                />
            </CurrentCategory.Provider>
        </ModalContext.Provider>
    );
}
