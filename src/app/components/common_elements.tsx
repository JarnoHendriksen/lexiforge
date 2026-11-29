import React, { Children } from "react";

import type { ButtonEventHandler } from "@customTypes/event";

import { getIconElement, type Icon } from "@/app/Icons";

export function Panel({
    children,
    title,
    style,
}: {
    children: React.ReactNode;
    title: string;
    style?: string | undefined;
}) {
    let divClasses =
        "flex flex-col grow items-center rounded-lg border border-solar-green dark:border-solar-blue gap-2 w-full text-left p-6 bg-solar-light dark:bg-solar-dark xl:items-start";
    divClasses = divClasses + (style === undefined ? "" : " " + style);
    return (
        <div className={divClasses}>
            <h1 className="text-2xl xl:text-3xl font-semibold leading-10 tracking-tight text-solar-darker dark:text-solar-lighter">
                {title}
            </h1>
            {children}
        </div>
    );
}

type LabelType = {
    label?: string;
    icon?: Icon;
};

export function Button({
    label,
    hasBg,
    isCompact,
    customStyle,
    hoverStyle,
    disabled,
    disabledStyle,
    onclick,
}: {
    label: LabelType;
    hasBg?: boolean;
    isCompact?: boolean;
    customStyle?: string;
    hoverStyle?: string;
    disabled?: boolean;
    disabledStyle?: string;
    onclick: ButtonEventHandler;
}) {
    const btnIcon = label.icon ? getIconElement(label.icon) : null;
    const btnLabel = label.label ? label.label : "";

    let classes = "cursor-pointer";
    if (hasBg) classes += " rounded-lg bg-solar-green dark:bg-solar-blue font-semibold text-solar-lighter";
    classes += isCompact ? "" : " px-4 py-2";

    if (hoverStyle) {
        const hoverClasses = hoverStyle.split(" ").map((c) => "hover:" + c);
        classes += " " + hoverClasses;
    } else {
        classes += " hover:brightness-[90%] hover:dark:brightness-[110%]";
    }

    if (disabled) {
        if (disabledStyle) classes += " " + disabledStyle;
        else classes += " bg-solar-gray";
    }

    if (customStyle) classes += " " + customStyle;

    return (
        <button type="button" onClick={onclick} className={classes} disabled={disabled}>
            <span className="flex flex-row justify-center items-center gap-1">
                {btnIcon}
                {btnLabel}
            </span>
        </button>
    );
}

export function Modal({ title, style, children }: { title: string; style: string; children: React.ReactNode }) {
    return (
        <div className="fixed top-0 left-0 right-0 bottom-0 flex flex-row justify-center items-center text-solar-darker dark:text-solar-lighter">
            <Panel title={title} style={style}>
                {children}
            </Panel>
        </div>
    );
}
