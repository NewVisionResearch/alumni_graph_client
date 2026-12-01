import { render, screen } from "@testing-library/react";
import GraphAlumnDetailsModalContainer from "./GraphAlumnDetailsModalContainer";
import FullCitation from "../../Dashboard/AlumnShow/PublicationDisplayCheck/FullCitation/FullCitation";

const publication = {
    authors: ["Garcia J", "Consortium"],
    pubdate: "2025-03-01",
    title: "Example paper",
};

test("graph details show a citation with a single-word author", () => {
    render(<GraphAlumnDetailsModalContainer alumn={{
        full_name: "Jane Garcia", search_query: "Garcia J",
        my_alumn_publications: [{ display: true, coauthors: [], publication }],
    }} />);
    expect(screen.getByText("Consortium")).toBeInTheDocument();
    expect(screen.getByText("Garcia J,")).toHaveClass("alumn");
});

test("dashboard details render even when a single-word author matches the last name", () => {
    render(<FullCitation alumnName="Jane Consortium" coauthors={[]} publication={publication} />);
    expect(screen.getByText("Consortium")).toBeInTheDocument();
});
