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
    usePunctuation: boolean;
}

export type Severity = "Error" | "Warning" | "Info" | "Trace";

export interface Message {
    visible: boolean;
    severity: Severity;
    message: string;
}
