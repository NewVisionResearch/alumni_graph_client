import CitationAuthors from "../../../../../Components/CitationAuthors";
import dashToDate from "../../../../../services/conversions";

function FullCitation({ alumnName, publication, coauthors }) {
    const {
        authors,
        elocationid,
        epubdate,
        pages,
        pmcid,
        pmid,
        pubdate,
        title,
        volume,
        source,
    } = publication;

    const displayDate = dashToDate(pubdate).split("-")[0];

    const decideClassName = (author) => {
        const splitName = (alumnName || "").split(" ");
        const first = splitName[0];
        const last = splitName[splitName.length - 1];
        const [authorLast, initials] = author.trim().split(/\s+/);
        const coauthorsLastNames = () => {
            let lastNames = coauthors.map((ca) => {
                let splitName = ca.split(" ");
                return splitName[splitName.length - 1];
            });
            return lastNames;
        };

        if (authorLast === last && initials && initials[0] === first[0]) {
            return "alumn";
        } else if (coauthorsLastNames().includes(authorLast)) {
            return "coauthor";
        } else {
            return "non-alumn";
        }
    };

    return (
        <div className="publication-list mx-4">
            <p>
                <CitationAuthors authors={authors} authorClass={decideClassName} />.{" "}
                {
                    <a
                        href={`https://pubmed.ncbi.nlm.nih.gov/${pmid}`}
                        rel="noreferrer"
                        target="_blank"
                    >
                        {title}
                    </a>
                }{" "}
                {source}. {displayDate || ""};{volume || ""}:{pages || ""}.
                {elocationid || ""}. Epub {epubdate || ""}. PMID: {pmid || ""};
                PMCID: {pmcid || ""}.
            </p>
        </div>
    );
}

export default FullCitation;
