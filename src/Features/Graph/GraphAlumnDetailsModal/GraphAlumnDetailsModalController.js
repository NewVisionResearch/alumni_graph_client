import { useState, useEffect } from "react";
import CloseButton from "react-bootstrap/CloseButton";

import GraphAlumnDetailsModalContainer from "./GraphAlumnDetailsModalContainer";
import Loading from "../../../Components/Loading/Loading";
import { fetchAlumnById } from "../../../services/api";

import "./styles/GraphAlumnDetailsModal.css";

function GraphAlumnDetailsModalController({ alumnId, closeModal }) {
    const [details, setDetails] = useState({ status: "loading" });

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        setDetails({ status: "loading" });

        async function loadDetails() {
            try {
                const response = await fetchAlumnById(alumnId, signal);
                if (!response.ok) {
                    throw new Error("Researcher unavailable");
                }

                const alumn = await response.json();
                if (!signal.aborted) {
                    setDetails({ status: "success", alumn });
                }
            } catch {
                if (!signal.aborted) {
                    setDetails({ status: "error" });
                }
            }
        }

        loadDetails();
        return () => controller.abort();
    }, [alumnId]);

    return (
        <div className="graph-alumn-details-modal">
            <CloseButton
                aria-label="Close researcher details"
                className="graph-alumn-details-modal-close-button"
                onClick={closeModal}
            />
            {details.status === "loading" && <Loading />}
            {details.status === "success" && (
                <GraphAlumnDetailsModalContainer alumn={details.alumn} />
            )}
            {details.status === "error" && (
                <p className="m-3" role="alert">Couldn’t load researcher details.</p>
            )}
        </div>
    );
}

export default GraphAlumnDetailsModalController;
