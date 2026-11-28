import React, { Children, MouseEventHandler } from "react";

import { getIconElement, type Icon } from "../Icons";
import type { ButtonEventHandler } from "../types";

export function Panel({
    children,
    title,
    styleClasses,
}: {
    children: React.ReactNode;
    title: string;
    styleClasses?: string | undefined;
}) {
    const childNodes = Children.map(children, (child) => child);
    let divClasses =
        "flex flex-col grow items-center rounded-lg border border-solar-green dark:border-solar-blue gap-2 w-full text-left p-8 bg-solar-light dark:bg-solar-dark xl:items-start";
    divClasses = divClasses + (styleClasses === undefined ? "" : " " + styleClasses);
    return (
        <div className={divClasses}>
            <h1 className="text-3xl font-semibold leading-10 tracking-tight text-solar-darker dark:text-solar-lighter">
                {title}
            </h1>
            {childNodes}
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
    if (hasBg) classes += " rounded-lg bg-solar-green dark:bg-solar-blue font-semibold";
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
            {btnIcon}
            {btnLabel}
        </button>
    );
}
