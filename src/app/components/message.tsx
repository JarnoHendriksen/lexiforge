"use client";
import React from "react";

import { MessageContext } from "@/app/project_context";
import getIcon, { getIconElement } from "@/app/Icons";

import { Button } from "./common_elements";

const severityColorMap = {
    Error: "bg-solar-red border-solar-orange",
    Warning: "bg-solar-orange border-solar-yellow",
    Info: "bg-solar-green border-solar-green dark:bg-solar-blue dark:border-solar-cyan",
    Trace: "bg-solar-green border-solar-green dark:bg-solar-blue dark:border-solar-cyan",
};

export default function MessageBar() {
    const message = React.useContext(MessageContext);

    const visible = message.value.visible ? "flex" : "hidden";

    const severityColor =
        severityColorMap[message.value.severity] ||
        "bg-solar-green border-solar-green dark:bg-solar-blue dark:border-solar-cyan";

    const handleCloseMessage = () => {
        message.set({ ...message.value, visible: false });
    };

    return (
        <div className={`fixed bottom-0 ${visible} flex-row justify-center items-center w-full pb-10`}>
            <div
                className={`flex flex-row justify-start gap-6 items-center w-[90vw] xl:w-[50vw] px-4 py-2 border-4 rounded-lg ${severityColor}`}
            >
                <span className="text-3xl">{getIconElement(getIcon("triangle-exclamation", true))}</span>
                <div className="flex flex-col">
                    <h3 className="opacity-100 text-solar-lighter font-bold">{message.value.severity}</h3>
                    <p className="opacity-100 text-solar-lighter">{message.value.message}</p>
                </div>
                <div className="grow"></div>
                {/* {getIconElement(getIcon("xmark", true))} */}
                <Button label={{ icon: getIcon("xmark", true) }} onclick={handleCloseMessage} />
            </div>
        </div>
    );
}
