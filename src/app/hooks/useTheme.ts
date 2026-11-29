import React from "react";

export default function useTheme() {
    const [theme, setTheme] = React.useState("light");
    const nextTheme = theme === "light" ? "dark" : "light";

    /* eslint-disable react-hooks/set-state-in-effect */
    React.useEffect(() => {
        if (sessionStorage.getItem("theme")) {
            setTheme(sessionStorage.getItem("theme")!);
        } else {
            if (window?.matchMedia) {
                if (window?.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark");
            }
        }
    }, []);

    React.useEffect(() => {
        document.documentElement.dataset.theme = theme;
        sessionStorage.setItem("theme", theme);
    }, [theme]);

    return () => setTheme(nextTheme);
}
