import { render, screen, waitForElementToBeRemoved } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import GraphController from "./Graph/GraphController";
import NavBarContainer from "./NavBar/NavBarContainer";
import { fetchGraphPublications } from "../services/api";

jest.mock("../services/api");
jest.mock("react-force-graph-2d", () => require("react").forwardRef(() => null));

function expectNvrLogoToOpenInNewTab() {
    const logo = screen.getByRole("link", {
        name: "New Vision Research (opens in a new tab)",
    });
    expect(logo).toHaveAttribute("href", "https://newvisionresearch.org");
    expect(logo).toHaveAttribute("target", "_blank");
    expect(logo.relList.contains("noopener")).toBe(true);
}

test("the public graph logo opens NVR in a new tab", async () => {
    fetchGraphPublications.mockResolvedValue({ json: async () => [] });
    render(<MemoryRouter><GraphController /></MemoryRouter>);
    await waitForElementToBeRemoved(screen.getByAltText("loading"));
    expectNvrLogoToOpenInNewTab();
});

test("the dashboard navigation logo opens NVR in a new tab", () => {
    render(<NavBarContainer labId={1} />);
    expectNvrLogoToOpenInNewTab();
});
