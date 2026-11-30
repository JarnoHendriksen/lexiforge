import type { ProjectData, Message } from "@customTypes/data";
import type { Grammar, GroupNode, CategoryNode } from "@customTypes/grammar";

export default function buildGrammar(data: ProjectData): Grammar {
    const categories = new Map<string, CategoryNode>();
    const groups = new Map<string, GroupNode>();
    const messages: Message[] = [];

    // First pass: parse categories and groups
    for (const category of data.categories) {
        if (categories.has(category.label) || data.groups.filter((i) => i.label === category.label).length > 0) {
            console.log("Skipping duplicate category.");
            messages.push({
                visible: true,
                severity: "Warning",
                message: `Skipped label detected: ${category.label}.`,
            });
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
        if (groups.has(group.label) || categories.has(group.label)) {
            console.log("Skipping duplicate group");
            messages.push({ visible: true, severity: "Warning", message: `Skipped duplicate label: ${group.label}.` });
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

        node.children = references
            .map((ref) => {
                const child = categories.get(ref) ?? groups.get(ref);

                if (!child) {
                    messages.push({
                        visible: true,
                        severity: "Warning",
                        message: `Skipped unknown label: ${group.label}.`,
                    });
                    return null;
                }

                return child;
            })
            .filter((i) => i !== null);
    }

    const words = [...groups.values()].filter((g) => g.type === "word");

    return {
        categories,
        groups,
        words,
        messages,
    };
}
