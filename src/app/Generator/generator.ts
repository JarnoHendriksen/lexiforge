import type { Grammar, GrammarNode } from "@customTypes/grammar";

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

function capitalize(word: string): string {
    return String(word).charAt(0).toUpperCase() + String(word).slice(1);
}

function getRandomInt(min: number, max: number): number {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateWord(grammar: Grammar): string {
    const word = randItem(grammar.words);
    return generate(word);
}

export default function generateWords(grammar: Grammar, count: number, usePunctuation: boolean): string[] {
    if (usePunctuation) {
        let prevHasPeriod = true; // Determines if next word should start with a capital letter
        let wordsSincePeriod = 0;

        const result = [];

        for (let i = 0; i < count; i++) {
            let word = generateWord(grammar);
            if (prevHasPeriod) word = capitalize(word);
            const hasPeriod = getRandomInt(2, 16) < wordsSincePeriod;
            if (hasPeriod || i === count - 1) {
                word += ".";
                wordsSincePeriod = 0;
                prevHasPeriod = true;
            } else {
                prevHasPeriod = false;
                wordsSincePeriod++;
            }

            result.push(word);
        }

        return result;
    } else return Array.from({ length: count }, () => generateWord(grammar));
}
