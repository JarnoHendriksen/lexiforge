import React from "react";

import type { ProjectData, Message } from "@customTypes/data";
import type { State } from "@customTypes/state";

export const ThemeContext = React.createContext("light");
export const ProjectContext = React.createContext({} as State<ProjectData>);
export const ModalContext = React.createContext({} as State<boolean>);
export const CurrentCategory = React.createContext({} as State<number>);
export const MessageContext = React.createContext({} as State<Message>);
