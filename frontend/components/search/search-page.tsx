"use client";

import { useState } from "react";
import { PageHeading, StatePanel } from "@/components/ui/primitives";

export function SearchPage() {
  const [query, setQuery] = useState("");
  return (
    <>
      <PageHeading title="Search learning material" description="Find modules, individual lessons, practical exercises, assessments and resources." />
      <div className="content-stack">
        <form className="search-form" onSubmit={(event) => event.preventDefault()}>
          <label className="visually-hidden" htmlFor="learning-search">Search course material</label>
          <input
            id="learning-search"
            className="search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by topic, skill or exercise"
            autoComplete="off"
          />
          <button className="button" type="submit" disabled={!query.trim()}>Search</button>
        </form>
        <StatePanel title="Search is awaiting a backend capability">
          FastAPI does not provide a course search endpoint. This page does not download all lesson bodies to build a browser-side index.
        </StatePanel>
        {query.trim() && (
          <p className="form-help" aria-live="polite">
            “{query}” has not been sent or searched. Search results will appear when a focused search contract is available.
          </p>
        )}
      </div>
    </>
  );
}
