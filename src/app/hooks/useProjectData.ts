import React from "react";

import type { ProjectData } from "@customTypes/data";
import type { State } from "@customTypes/state";
import { isValidFormData } from "@customTypes/validation";

import useStateObj from "@hooks/useStateObj";

export default function useProjectData(defaultValue: ProjectData): State<ProjectData> {
    const initialized = useStateObj(false);
    const project = useStateObj(defaultValue);

    /* eslint-disable react-hooks/set-state-in-effect */
    React.useEffect(() => {
        console.log("Checking session storage for projectData");
        const storedValue = sessionStorage.getItem("projectData");
        if (storedValue !== null) {
            console.log("projectData found:");
            console.log(storedValue);
            const json = JSON.parse(storedValue);
            if (isValidFormData(json)) project.set(json as ProjectData);
        }

        initialized.set(true);
    }, []);

    React.useEffect(() => {
        if (!initialized.value) return;
        const currentState = JSON.stringify(project.value);
        sessionStorage.setItem("projectData", currentState);
        console.log("Saved state to sessionStorage");
    }, [project.value, initialized.value]);

    return project;
}
