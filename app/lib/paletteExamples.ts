export const contrastExamples = [
    { label: "Muted text before repair", fg: "#777777", bg: "#FFFFFF" },
    { label: "Muted text after repair", fg: "#757575", bg: "#FFFFFF" },
    { label: "Primary button label", fg: "#FFFFFF", bg: "#1D4ED8" },
    { label: "Dashboard text on canvas", fg: "#172554", bg: "#F8FAFC" },
    { label: "Operational status", fg: "#166534", bg: "#F0FDF4", cue: "✓ Operational" },
    { label: "Outage status", fg: "#9F1239", bg: "#FFF1F2", cue: "! Outage" },
] as const;

export const statusExamples = [contrastExamples[4], contrastExamples[5]];
