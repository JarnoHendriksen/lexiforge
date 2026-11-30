/* eslint-disable @typescript-eslint/no-explicit-any */
function isValidCategory(data: any): boolean {
    const hasID = data.id && typeof data.id == "number";
    const hasName = data.name && typeof data.name == "string";
    const hasLabel = data.label && typeof data.label == "string";
    const hasContent = data.content && typeof data.content == "string";

    return hasID && hasName && hasLabel && hasContent && Object.keys(data).length === 4;
}

function isValidGroup(data: any): boolean {
    const hasID = data.id && typeof data.id == "number";
    const hasName = data.name && typeof data.name == "string";
    const hasLabel = data.label && typeof data.label == "string";
    const hasContent = data.content && typeof data.content == "string";
    const hasRelation = data.relation && typeof data.relation == "string" && "AND OR XOR".includes(data.relation);
    const hasType = data.type && typeof data.type == "string" && "group syllable syllGroup word".includes(data.type);

    return hasID && hasName && hasLabel && hasContent && hasRelation && hasType && Object.keys(data).length === 6;
}

export function isValidFormData(data: any): boolean {
    const validCategories =
        data.categories && data.categories.reduce((acc: any, val: any) => acc && isValidCategory(val));
    const validGroups = data.groups && data.groups.reduce((acc: any, val: any) => acc && isValidGroup(val));
    const hasOutputLength = data.outputLength && typeof data.outputLength == "number";
    const hasUsePunctuation = data.usePunctuation !== undefined && typeof data.usePunctuation == "boolean";

    return validCategories && validGroups && hasOutputLength && hasUsePunctuation && Object.keys(data).length === 4;
}
