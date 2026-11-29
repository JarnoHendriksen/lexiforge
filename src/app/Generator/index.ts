import type { ProjectData } from "@customTypes/data";

import buildGrammar from "./parser";
import generateWords from "./generator";

export default function Generate(data: ProjectData) {
    const grammar = buildGrammar(data);

    const result = generateWords(grammar, data.outputLength, data.usePunctuation);

    return result.join(" ");
}
