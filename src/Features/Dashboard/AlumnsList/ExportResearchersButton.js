import { useContext, useState } from "react";
import Button from "react-bootstrap/Button";
import { AdminContext } from "../../../Context/AdminContext/AdminContext";
import { fetchAlumnsIndex } from "../../../services/api";

function csvField(value) {
    let text = value ?? "";
    // Keep spreadsheet apps from interpreting names or queries as formulas.
    if (/^\s*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
}

function downloadResearchers(researchers, labId) {
    const rows = [["Researcher", "Search Query"]];
    for (const { full_name, search_query } of researchers) {
        rows.push([full_name, search_query]);
    }
    const csv = rows.map((row) => row.map(csvField).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8",
    }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `lab-${labId}-researchers.csv`;
    document.body.appendChild(link);
    try {
        link.click();
    } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

export default function ExportResearchersButton({ disabled }) {
    const { labId } = useContext(AdminContext);
    const [isExporting, setIsExporting] = useState(false);
    const [error, setError] = useState("");

    async function handleExport() {
        setIsExporting(true);
        setError("");
        try {
            // Read current saved queries, including edits made since the list loaded.
            const response = await fetchAlumnsIndex(labId);
            if (!response.ok) throw new Error("Researcher list unavailable");
            downloadResearchers(await response.json(), labId);
        } catch {
            setError("Couldn’t export researchers. Please try again.");
        } finally {
            setIsExporting(false);
        }
    }

    return (
        <div className="mx-2">
            <Button className="button" type="button" size="sm"
                disabled={disabled || !labId || isExporting} onClick={handleExport}>
                {isExporting ? "Exporting…" : "Export Researchers (CSV)"}
            </Button>
            {error && <p className="text-danger" role="alert">{error}</p>}
        </div>
    );
}
