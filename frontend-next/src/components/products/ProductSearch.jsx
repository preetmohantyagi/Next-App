"use client";

import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ProductSearch({
  query,
  onQueryChange,
  onSubmit,
  isLoading,
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
      role="search"
    >
      <Input
        label="Search products"
        placeholder="What are you looking for?"
        value={query}
        maxLength={100}
        onChange={(event) => onQueryChange(event.target.value)}
        autoComplete="off"
      />
      <Button
        type="submit"
        loading={isLoading}
        disabled={!query.trim()}
        className="shrink-0 sm:min-w-32"
      >
        {!isLoading && <Search size={17} aria-hidden="true" />}
        Search
      </Button>
    </form>
  );
}
