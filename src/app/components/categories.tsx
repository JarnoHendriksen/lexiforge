import React, { MouseEventHandler } from "react";
import { createPortal } from "react-dom";

import getIcon from "../Icons";
import type { Category, ProjectData, Message, InputEvent, SelectEvent } from "../types";
import { ProjectContext, ModalContext, CurrentCategory } from "../project_context";

import { Panel, Button } from "./common_elements";

export function CategoryItem({ idx }: { idx: number }) {
    const [formData, setFormData] = React.useContext(ProjectContext);
    const [, setModalOpen] = React.useContext(ModalContext);
    const [, setCurrentCategory] = React.useContext(CurrentCategory);

    const category = formData.categories.filter((item) => item.id === idx).at(0);
    if (category === undefined) return null;

    const label = category.label;

    const handleClickEdit = () => {
        setModalOpen(true);
        setCurrentCategory(idx);
    };

    const handleDelete = () => {
        setFormData({ ...formData, categories: formData.categories.filter((i) => i.id !== idx) });
    };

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
                    customStyle="hover:text-solar-red"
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
    const [formData, setFormData] = React.useContext(ProjectContext);
    const [newFormData, setNewFormData] = React.useState({} as ProjectData);

    /* eslint-disable react-hooks/set-state-in-effect */
    React.useEffect(() => {
        setNewFormData(JSON.parse(JSON.stringify(formData)));
    }, [formData]);

    if (!isOpen) return null;
    const optionFontFamily = {
        fontFamily: "Monospace",
        fontSize: "1.2em",
    };

    if (Object.keys(newFormData).length === 0) {
        setNewFormData(JSON.parse(JSON.stringify(formData)));
    }

    const catLabels = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

    const labelTaken = (label: string) => {
        const catsWithLabel = formData.categories.filter((c) => c.label === label);
        const groupsWithLabel = formData.groups.filter((g) => g.label === label);
        return catsWithLabel.length + groupsWithLabel.length > 0;
    };

    const handleOnChange = (e: InputEvent | SelectEvent) => {
        const newVal = e.currentTarget.value;
        const tempData = { ...newFormData };
        const target = e.currentTarget.name;

        if (target.includes("catLabel")) {
            tempData.categories.filter((item) => item.id === idx)[0].label = newVal;
        } else if (target.includes("catName")) {
            tempData.categories.filter((item) => item.id === idx)[0].name = newVal.replace(/[^\w_\ ]/g, "");
        } else if (target.includes("catContent")) {
            tempData.categories.filter((item) => item.id === idx)[0].content = newVal.replace(/[^\w_\ ,;]/g, "");
        }

        setNewFormData(tempData);
    };

    return createPortal(
        <div className="fixed top-0 left-0 right-0 bottom-0 flex flex-row justify-center items-center">
            {Object.keys(newFormData).length > 0 && (
                <Panel
                    title="Edit Category"
                    styleClasses="max-w-[95vw]! min-h-[95vh]! xl:max-w-[50vw]! xl:min-h-[80vh]! border border-solar-green"
                >
                    <fieldset className="flex flex-row justify-start items-center gap-2 px-4 py-2 pb-4 w-full bg-solar-darker border border-solar-green dark:border-solar-blue rounded-lg">
                        <legend>Category Name</legend>

                        <select
                            name={"catLabel" + idx}
                            value={newFormData.categories.filter((item) => item.id === idx).at(0)?.label ?? "None"}
                            onChange={handleOnChange}
                            className="rounded-l-lg px-3 py-2 font-sans bg-solar-light dark:bg-solar-dark"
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
                            value={newFormData.categories.filter((item) => item.id === idx).at(0)?.name ?? "None"}
                            onChange={handleOnChange}
                            className="rounded-r-lg px-3 py-2 grow font-sans bg-solar-light dark:bg-solar-dark"
                        />
                    </fieldset>
                    <fieldset className="flex flex-row justify-center items-center gap-2 px-4 py-2 pb-4 mb-4 w-full bg-solar-darker border border-solar-green dark:border-solar-blue rounded-lg">
                        <legend>Content</legend>
                        <input
                            type="text"
                            name={"catContent" + idx}
                            value={newFormData.categories.filter((item) => item.id === idx).at(0)?.content ?? "None"}
                            onChange={handleOnChange}
                            className="rounded-lg px-3 py-2 grow font-sans bg-solar-light dark:bg-solar-dark"
                        />
                    </fieldset>

                    <span>
                        <Button
                            label={{ label: "Cancel" }}
                            onclick={(e) => {
                                setNewFormData({} as ProjectData);
                                onClose(e);
                            }}
                        />
                        <Button
                            label={{ label: "Save" }}
                            onclick={(e) => {
                                setFormData(newFormData);
                                setNewFormData({} as ProjectData);
                                onClose(e);
                            }}
                            hasBg
                        />
                        <Button
                            label={{ label: "Delete" }}
                            onclick={(e) => {
                                setFormData({
                                    ...formData,
                                    categories: formData.categories.filter((item) => item.id !== idx),
                                });
                                setNewFormData({} as ProjectData);
                                onClose(e);
                            }}
                            customStyle="text-solar-red hover:underline"
                        />
                    </span>
                </Panel>
            )}
        </div>,
        document.body,
    );
}

export default function Categories() {
    const [formData, setFormData] = React.useContext(ProjectContext);
    const [modalOpen, setModalOpen] = React.useState(false);
    const [currentCategory, setCurrentCategory] = React.useState(0);
    const [nextID, setNextID] = React.useState(0);

    const categories = formData.categories.map((item) => <CategoryItem key={item.id} idx={item.id} />);

    const getNextAvailableLabel = () => {
        const labels = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

        for (const c of labels) {
            const catsWithLabel = formData.categories.filter((cat) => cat.label === c);
            const groupsWithLabel = formData.groups.filter((g) => g.label === c);
            if (catsWithLabel.length === 0 && groupsWithLabel.length === 0) return c;
        }

        return "";
    };

    const handleAddCategory = () => {
        const newCategory: Category = {
            id: nextID,
            name: "New Category",
            label: getNextAvailableLabel(),
            content: "",
        };
        setFormData({ ...formData, categories: [...formData.categories, newCategory] });
        setNextID(nextID + 1);
    };

    return (
        <ModalContext.Provider value={[modalOpen, setModalOpen]}>
            <CurrentCategory.Provider value={[currentCategory, setCurrentCategory]}>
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
                <CategoryModal idx={currentCategory} isOpen={modalOpen} onClose={() => setModalOpen(false)} />
            </CurrentCategory.Provider>
        </ModalContext.Provider>
    );
}
