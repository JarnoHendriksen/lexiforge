import type { GroupType, GroupRelation, Message } from "@customTypes/data";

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
    messages: Message[];
}
