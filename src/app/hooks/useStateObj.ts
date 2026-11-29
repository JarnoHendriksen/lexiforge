import React from "react";

import type { State } from "@customTypes/state";

export default function useStateObj<T>(value: T): State<T> {
    const [val, setFn] = React.useState(value);

    return { value: val, set: setFn };
}
