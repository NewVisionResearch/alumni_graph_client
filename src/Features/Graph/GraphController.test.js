import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import GraphController from "./GraphController";
import { fetchAlumnById, fetchGraphPublications } from "../../services/api";

jest.mock("../../services/api");
jest.mock("react-force-graph-2d", () => {
    const React = require("react");
    return React.forwardRef(({ graphData, onNodeClick }, ref) => {
        React.useImperativeHandle(ref, () => ({
            d3Force: () => ({ strength: jest.fn() }),
            zoom: jest.fn(),
            centerAt: jest.fn(),
        }));
        return graphData.nodes.map(node => (
            <button key={node.id} onClick={() => onNodeClick(node)}>{node.id}</button>
        ));
    });
});

test("the map stays usable when a researcher's details request fails", async () => {
    fetchGraphPublications.mockResolvedValue({ json: async () => [{
        joins: [{ alumn_id: 1, display_name: "researcher one" },
                { alumn_id: 2, display_name: "researcher two" }],
    }] });
    fetchAlumnById.mockResolvedValueOnce({ ok: false })
        .mockResolvedValueOnce({ ok: true, json: async () => ({
            full_name: "Researcher Two", search_query: "", my_alumn_publications: [],
        }) });
    render(<MemoryRouter><GraphController /></MemoryRouter>);
    fireEvent.click(await screen.findByRole("button", { name: "researcher one" }));
    expect(screen.getByRole("heading", { name: "Loading..." })).toBeInTheDocument();
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t load researcher details.");
    fireEvent.click(screen.getByRole("button", { name: "Close researcher details" }));
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "researcher two" }));
    expect(screen.getByRole("heading", { name: "Loading..." })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Researcher Two" })).toBeInTheDocument();
});
