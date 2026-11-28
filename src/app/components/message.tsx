import React from "react";
import { createPortal } from "react-dom";

import { Button } from "./common_elements";

import { MessageContext, ThemeContext } from "../project_context";
import type { Message } from "../types";
import getIcon, { getIconElement } from "../Icons";

const severityColorMap = {
    Error: ["bg-solar-red border-solar-orange"],
    Warning: ["bg-solar-orange border-solar-yellow"],
    Info: ["bg-solar-green border-solar-green", "bg-solar-blue border-solar-cyan"],
    Trace: ["bg-solar-green border-solar-green", "bg-solar-blue border-solar-cyan"],
};

export default function MessageBar() {
    const [message, setMessage] = React.useContext(MessageContext);

    const visible = message.visible ? "flex" : "hidden";
    const theme = React.useContext(ThemeContext);

    const severityColor = severityColorMap[message.severity];
    const colorIdx = theme === "dark" && severityColor.length > 1 ? 1 : 0;

    const handleCloseMessage = () => {
        setMessage({ ...message, visible: false });
    };

    return (
        <div className={`fixed bottom-0 ${visible} flex-row justify-center items-center w-full pb-10`}>
            <div
                className={`flex flex-row justify-start gap-6 items-center w-[90vw] xl:w-[50vw] px-4 py-2 border-4 rounded-lg ${severityColor[colorIdx]}`}
            >
                <span className="text-3xl">{getIconElement(getIcon("triangle-exclamation", true))}</span>
                <div className="flex flex-col">
                    <h3 className="opacity-100 text-solar-lighter font-bold">{message.severity}</h3>
                    <p className="opacity-100 text-solar-lighter">{message.message}</p>
                </div>
                <div className="grow"></div>
                {/* {getIconElement(getIcon("xmark", true))} */}
                <Button label={{ icon: getIcon("xmark", true) }} onclick={handleCloseMessage} />
            </div>
        </div>
    );
}
