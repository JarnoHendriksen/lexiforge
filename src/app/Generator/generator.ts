import type { Grammar, GrammarNode } from "@customTypes/grammar";
import { Message } from "@customTypes/data";

function randItem<T>(items: T[]): T {
    return items[Math.floor(Math.random() * items.length)];
}

function generate(node: GrammarNode, depth: number = 20): string | Message {
    if (node.kind === "category") {
        return randItem(node.characters);
    } else if (depth === 0) {
        return {
            visible: true,
            severity: "Error",
            message: "Reached node search depth limit. Word definition might contain circular references!",
        };
    }

    const children = node.children;

    switch (node.relation) {
        case "XOR": {
            const res = generate(randItem(children), depth - 1);
            if (typeof res === "string") return res;
            return res;
        }

        case "AND": {
            const res = children.map((s) => generate(s, depth - 1));
            const filtered = res.filter((r) => typeof r === "string");
            if (res.length !== filtered.length) return res.filter((r) => typeof r !== "string")[0];
            else return res.join("");
        }

        case "OR": {
            const selected = children.filter(() => Math.random() < 0.5);
            const res = selected.map((s) => generate(s, depth - 1));
            const filtered = res.filter((r) => typeof r === "string");
            if (res.length !== filtered.length) return res.filter((r) => typeof r !== "string")[0];
            else return res.join("");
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

function generateWord(grammar: Grammar): string | Message {
    const word = randItem(grammar.words);
    return generate(word);
}

export default function generateWords(grammar: Grammar, count: number, usePunctuation: boolean): string[] | Message {
    if (usePunctuation) {
        let recursionError: Message | undefined = undefined;
        let prevHasPeriod = true; // Determines if next word should start with a capital letter
        let wordsSincePeriod = 0;

        const result = [];

        for (let i = 0; i < count; i++) {
            const res: string | Message = generateWord(grammar);
            if (typeof res !== "string") recursionError = res;

            let word = res as string;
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

        return recursionError || result;
    } else {
        const result = Array.from({ length: count }, () => generateWord(grammar));
        const filteredResult = result.filter((r) => typeof r === "string");
        if (result.length !== filteredResult.length) return result.filter((r) => typeof r === "object")[0];
        else return result as string[];
    }
}
