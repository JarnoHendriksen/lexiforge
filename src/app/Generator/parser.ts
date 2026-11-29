import type { ProjectData } from "@customTypes/data";
import type { Grammar, GroupNode, CategoryNode } from "@customTypes/grammar";

export default function buildGrammar(data: ProjectData): Grammar {
    const categories = new Map<string, CategoryNode>();
    const groups = new Map<string, GroupNode>();

    // First pass: parse categories and groups
    for (const category of data.categories) {
        if (categories.has(category.label)) {
            console.log("Skipping duplicate category.");
            continue;
        }

        categories.set(category.label, {
            kind: "category",
            id: category.id,
            name: category.name,
            label: category.label,
            characters: category.content
                .split(/[,;\ ]+/g)
                .map((c) => c.trim())
                .filter(Boolean),
        });
    }

    for (const group of data.groups) {
        if (groups.has(group.label)) {
            console.log("Skipping duplicate group");
            continue;
        }

        groups.set(group.label, {
            kind: "group",
            id: group.id,
            name: group.name,
            label: group.label,
            type: group.type,
            relation: group.relation,
            children: [],
        });
    }

    // Second pass: Resolve group references
    for (const group of data.groups) {
        const node = groups.get(group.label)!;

        const references = group.content
            .split(/[,;\ ]+/g)
            .map((ref) => ref.trim())
            .filter(Boolean);

        node.children = references.map((ref) => {
            const child = categories.get(ref) ?? groups.get(ref);

            if (!child) {
                throw new Error(`Unknown reference "${ref}" in group "${group.label}"`);
            }

            return child;
        });
    }

    const words = [...groups.values()].filter((g) => g.type === "word");

    return {
        categories,
        groups,
        words,
    };
}
