import type { ProjectData, Message } from "@customTypes/data";

import buildGrammar from "./parser";
import generateWords from "./generator";

export default function Generate(data: ProjectData): [string, Message[]] {
    const grammar = buildGrammar(data);

    const result = generateWords(grammar, data.outputLength, data.usePunctuation);

    // if (typeof result != "string") return ["", [result as Message] as Message[]];
    // else return [(result as string[]).join(" "), grammar.messages];

    console.log("Generator result: ");
    console.log(result);

    if (Array.isArray(result)) {
        return [result.join(" "), grammar.messages];
    } else {
        return ["Invalid output.", [...grammar.messages, result] as Message[]];
    }
}
