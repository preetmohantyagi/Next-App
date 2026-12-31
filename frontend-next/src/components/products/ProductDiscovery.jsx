"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { ProductDetails } from "@/components/products/ProductDetails";
import { ProductEmptyState } from "@/components/products/ProductEmptyState";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductSearch } from "@/components/products/ProductSearch";
import { CartCountLink } from "@/components/cart/CartCountLink";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { searchProducts } from "@/services/product-api";

export function ProductDiscovery() {
  const [query, setQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [notice, setNotice] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function submitSearch() {
    const normalizedQuery = query.trim();
    if (!normalizedQuery || isLoading) {
      return;
    }

    setIsLoading(true);
    setError("");
    setNotice("");
    setSearchedQuery(normalizedQuery);
    try {
      const result = await searchProducts({ query: normalizedQuery });
      setProducts(result.products);
      setNotice(result.notice);
    } catch (searchError) {
      setProducts([]);
      setError(searchError.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <main className="min-h-screen bg-background py-8 sm:py-12">
        <Container>
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg text-lg font-semibold text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
                <ShoppingBag size={18} aria-hidden="true" />
              </span>
              ShopPilot
            </Link>
            <div className="flex items-center gap-2">
              <CartCountLink />
              <Button href="/chat" variant="outline">
                <ArrowLeft size={16} aria-hidden="true" />
                Go to chat
              </Button>
            </div>
          </header>

          <section aria-labelledby="products-heading">
            <div className="mb-7 max-w-2xl">
              <p className="text-sm font-semibold text-primary">
                Product discovery
              </p>
              <h1
                id="products-heading"
                className="mt-2 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl"
              >
                Find products that fit
              </h1>
              <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
                Search the product catalog by name or description.
              </p>
            </div>

            <div className="mb-8 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
              <ProductSearch
                query={query}
                onQueryChange={setQuery}
                onSubmit={submitSearch}
                isLoading={isLoading}
              />
            </div>

            {error ? (
              <ProductEmptyState
                kind="error"
                title="Search couldn’t be completed"
                description={error}
                action={
                  <Button
                    type="button"
                    variant="outline"
                    onClick={submitSearch}
                    className="mt-5"
                  >
                    Try again
                  </Button>
                }
              />
            ) : isLoading ? (
              <p
                role="status"
                aria-live="polite"
                className="py-12 text-center text-sm text-text-secondary"
              >
                Searching products…
              </p>
            ) : !searchedQuery ? (
              <ProductEmptyState
                title="Start with a search"
                description="Enter a product name or description to explore matching products."
              />
            ) : products.length === 0 ? (
              <ProductEmptyState
                kind="results"
                title="No products found"
                description={`No products matched “${searchedQuery}”. Try a different search.`}
              />
            ) : (
              <section aria-label={`Search results for ${searchedQuery}`}>
                {notice && (
                  <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                    {notice}
                  </p>
                )}
                <p className="mb-4 text-sm text-text-secondary">
                  {products.length} {products.length === 1 ? "result" : "results"}{" "}
                  for <span className="font-medium text-text-primary">{searchedQuery}</span>
                </p>
                <ProductGrid
                  products={products}
                  onViewDetails={setSelectedProduct}
                />
              </section>
            )}
          </section>
        </Container>
      </main>
      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}
