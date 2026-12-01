import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AlumnsListController from "./AlumnsListController";
import { AdminContext } from "../../../Context/AdminContext/AdminContext";
import { fetchAlumnsIndex } from "../../../services/api";

jest.mock("../../../services/api");
const list = [
    { alumn_id: 1, full_name: "Jane García", search_query: "old query" },
    { alumn_id: 2, full_name: "Sam Lee", search_query: "" },
];

function renderList() {
    render(
        <AdminContext.Provider value={{ labId: 7 }}>
            <AlumnsListController alumns={list} handleItemClick={jest.fn()} />
        </AdminContext.Provider>
    );
}

test("export downloads the whole current lab and preserves punctuation and Unicode", async () => {
    renderList();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Jane" } });
    const query = '"García, J"[Author] OR\n"Lee S"[Author]';
    fetchAlumnsIndex.mockResolvedValue({
        ok: true, json: async () => [
            { ...list[0], search_query: query },
            { ...list[1], search_query: null },
            { full_name: "=example", search_query: "x" },
        ],
    });
    URL.createObjectURL = jest.fn(() => "blob:export");
    URL.revokeObjectURL = jest.fn();
    let filename;
    const download = jest.spyOn(HTMLAnchorElement.prototype, "click")
        .mockImplementation(function () { filename = this.download; });
    try {
        fireEvent.click(screen.getByRole("button", { name: /export researchers/i }));
        await waitFor(() => expect(download).toHaveBeenCalledTimes(1));
        expect(fetchAlumnsIndex).toHaveBeenCalledWith(7);
        expect(filename).toBe("lab-7-researchers.csv");
        const reader = new FileReader();
        const text = new Promise(resolve => { reader.onload = () => resolve(reader.result); });
        reader.readAsText(URL.createObjectURL.mock.calls[0][0]);
        expect(await text).toBe([
            '"Researcher","Search Query"',
            '"Jane García","""García, J""[Author] OR\n""Lee S""[Author]"',
            '"Sam Lee",""',
            `"'=example","x"`,
        ].join("\r\n"));
    } finally {
        download.mockRestore();
    }
});

test("an export failure leaves the researcher list available for retry", async () => {
    renderList();
    fetchAlumnsIndex.mockResolvedValue({ ok: false });
    const button = screen.getByRole("button", { name: /export researchers/i });
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent(/try again/i);
    expect(button).toBeEnabled();
});
