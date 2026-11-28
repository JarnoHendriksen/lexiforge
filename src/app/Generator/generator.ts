import type { Grammar, GrammarNode } from "../types";

function randItem<T>(items: T[]): T {
    return items[Math.floor(Math.random() * items.length)];
}

function generate(node: GrammarNode): string {
    if (node.kind === "category") {
        return randItem(node.characters);
    }

    const children = node.children;

    switch (node.relation) {
        case "XOR":
            return generate(randItem(children));

        case "AND":
            return children.map(generate).join("");

        case "OR": {
            const selected = children.filter(() => Math.random() < 0.5);
            return selected.map(generate).join("");
        }
    }
}

function generateWord(grammar: Grammar): string {
    const word = randItem(grammar.words);
    return generate(word);
}

export default function generateWords(grammar: Grammar, count: number): string[] {
    return Array.from({ length: count }, () => generateWord(grammar));
}
