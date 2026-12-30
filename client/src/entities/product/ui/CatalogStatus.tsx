import type { Catalog } from "../model/useCatalog";

export default function CatalogStatus({ catalog }: { catalog: Catalog }) {
  if (catalog.isError) {
    return (
      <div className="status" role="status">
        We couldn’t load the collection.{" "}
        <button className="underlink" onClick={() => catalog.refetch()}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <p className="status" role="status">
      {catalog.isFetching ? "Gathering the pieces…" : "No pieces here just yet."}
    </p>
  );
}
