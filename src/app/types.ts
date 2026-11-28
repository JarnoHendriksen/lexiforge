//// Input Data Types ////

export interface Category {
    id: number;
    name: string;
    label: string;
    content: string; // comma-separated list of output characters
}

// group = collection of categories or other groups
// syllable = collection of groups and/or categories that can form a syllable
// syllGroup = collection of syllables that do not form a standalone word
// word = collection of syllables/syllGroups that can form a word
export type GroupType = "group" | "syllable" | "syllGroup" | "word";

// XOR = the output is exactly one of the options ( A | B | C )
// OR = the output is any sequence of options, in the given order ( A | AB | AC | BC | ABC )
// AND = the output is the whole sequence of options ( ABC )
export type GroupRelation = "XOR" | "OR" | "AND";

export interface Group {
    id: number;
    label: string;
    name: string;
    type: GroupType;
    relation: GroupRelation;
    content: string; // Sequence of group or category labels
}

export interface ProjectData {
    categories: Category[];
    groups: Group[];
    outputLength: number;
}

//// END Input Data Types ////

//// Grammar Types ////

export interface CategoryNode {
    kind: "category";
    id: number;
    name: string;
    label: string;
    characters: string[];
}

export interface GroupNode {
    kind: "group";
    id: number;
    name: string;
    label: string;
    type: GroupType;
    relation: GroupRelation;
    children: GrammarNode[];
}

export type GrammarNode = CategoryNode | GroupNode;

export interface Grammar {
    categories: Map<string, CategoryNode>;
    groups: Map<string, GroupNode>;
    words: GroupNode[];
}

//// END Grammar Types ////

//// React Types ////

export type ReactState<T> = [T, React.Dispatch<React.SetStateAction<T>>];
export type StateSetFn<T> = React.Dispatch<React.SetStateAction<T>>;

export type InputEvent = React.ChangeEvent<HTMLInputElement>;
export type SelectEvent = React.ChangeEvent<HTMLSelectElement>;
export type ButtonEvent = React.MouseEvent<HTMLButtonElement>;

export type InputEventHandler = React.ChangeEventHandler<HTMLInputElement>;
export type SelectEventHandler = React.ChangeEventHandler<HTMLSelectElement>;
export type ButtonEventHandler = React.MouseEventHandler<HTMLButtonElement>;

//// END React Types ////

//// Logging Stuff ////

export type Severity = "Error" | "Warning" | "Info" | "Trace";

export interface Message {
    visible: boolean;
    severity: Severity;
    message: string;
}

//// END Logging Stuff ////

//// Object Validation ////

// Type checking incoming JSON Schemas
/* eslint-disable @typescript-eslint/no-explicit-any */
function isValidCategory(data: any): boolean {
    const hasID = data.id && typeof data.id == "number";
    const hasName = data.name && typeof data.name == "string";
    const hasLabel = data.label && typeof data.label == "string";
    const hasContent = data.content && typeof data.content == "string";

    return hasID && hasName && hasLabel && hasContent && Object.keys(data).length === 4;
}

function isValidGroup(data: any): boolean {
    const hasID = data.id && typeof data.id == "number";
    const hasName = data.name && typeof data.name == "string";
    const hasLabel = data.label && typeof data.label == "string";
    const hasContent = data.content && typeof data.content == "string";
    const hasRelation = data.relation && typeof data.relation == "string" && "AND OR XOR".includes(data.relation);
    const hasType = data.type && typeof data.type == "string" && "group syllable syllGroup word".includes(data.type);

    return hasID && hasName && hasLabel && hasContent && hasRelation && hasType && Object.keys(data).length === 6;
}

export function isValidFormData(data: any): boolean {
    const validCategories =
        data.categories && data.categories.reduce((acc: any, val: any) => acc && isValidCategory(val));
    const validGroups = data.groups && data.groups.reduce((acc: any, val: any) => acc && isValidGroup(val));
    const hasOutputLength = data.outputLength && typeof data.outputLength == "number";

    return validCategories && validGroups && hasOutputLength && Object.keys(data).length === 3;
}

//// END Object Validation ////
