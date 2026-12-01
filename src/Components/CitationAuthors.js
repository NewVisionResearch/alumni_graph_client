export default function CitationAuthors({ authors, authorClass }) {
    const names = (authors || []).filter(
        (author) => typeof author === "string" && author.trim()
    );

    return names.map((author, index) => (
        <span key={index} className={authorClass(author)}>
            {author}{index < names.length - 1 ? ", " : ""}
        </span>
    ));
}
