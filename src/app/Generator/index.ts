import type { ProjectData } from "../types";

import buildGrammar from "./parser";
import generateWords from "./generator";

export default function Generate(data: ProjectData) {
    const grammar = buildGrammar(data);

    const result = generateWords(grammar, data.outputLength);

    return result.join(" ");
}
