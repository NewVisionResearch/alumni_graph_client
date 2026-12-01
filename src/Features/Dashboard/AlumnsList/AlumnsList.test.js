import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AlumnsListController from "./AlumnsListController";

test("Enter leaves the current researcher filter and results on the page", async () => {
    const user = userEvent.setup();
    const researchers = [
        { alumn_id: 1, full_name: "Jane García" },
        { alumn_id: 2, full_name: "Sam Lee" },
    ];
    render(<AlumnsListController alumns={researchers} />);

    const field = screen.getByRole("textbox", { name: /search list/i });
    await user.type(field, "García");
    const submitted = jest.fn(event => event.defaultPrevented);
    document.addEventListener("submit", submitted, { once: true });
    await user.keyboard("{Enter}");

    expect(submitted).toHaveReturnedWith(true);
    expect(field).toHaveValue("García");
    expect(screen.getByText("Jane García")).toBeInTheDocument();
    expect(screen.queryByText("Sam Lee")).toBeNull();
});
