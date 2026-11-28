import { library, findIconDefinition, IconName, IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { far } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export type Icon = IconDefinition;

export function initializeIcons() {
    library.add(fas, far);
}

export function getIconElement(icon: IconDefinition) {
    return <FontAwesomeIcon icon={icon} />;
}

export default function getIcon(name: IconName, isSolid?: boolean) {
    return findIconDefinition({ prefix: isSolid ? "fas" : "far", iconName: name });
}
