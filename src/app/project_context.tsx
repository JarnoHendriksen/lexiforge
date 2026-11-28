import React from "react";

import { ProjectData, Message, ReactState } from "./types";

export const ThemeContext = React.createContext("light");
export const ProjectContext = React.createContext({} as ReactState<ProjectData>);
export const ModalContext = React.createContext({} as ReactState<boolean>);
export const CurrentCategory = React.createContext({} as ReactState<number>);
export const MessageContext = React.createContext({} as ReactState<Message>);
