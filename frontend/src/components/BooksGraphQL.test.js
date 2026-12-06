import React from "react";
import { render, screen } from "@testing-library/react";
import { gql, useQuery } from "@apollo/client";
import BooksGraphQL, { BOOKS_QUERY } from "./BooksGraphQL";

jest.mock("@apollo/client", () => ({
  gql: jest.fn((strings, ...values) => strings.join("")),
  useQuery: jest.fn(),
}));

describe("BooksGraphQL component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders loading state while query is in flight", () => {
    useQuery.mockReturnValue({
      data: undefined,
      loading: true,
      error: undefined,
      refetch: jest.fn(),
    });

    render(<BooksGraphQL />);
    expect(useQuery).toHaveBeenCalledWith(BOOKS_QUERY);
    expect(screen.getByText(/loading books via graphql/i)).toBeInTheDocument();
  });

  test("renders error message when query fails", () => {
    useQuery.mockReturnValue({
      data: undefined,
      loading: false,
      error: { message: "Network request failed" },
      refetch: jest.fn(),
    });

    render(<BooksGraphQL />);
    expect(screen.getByText(/graphql error: network request failed/i)).toBeInTheDocument();
  });

  test("renders books returned by GraphQL query", () => {
    useQuery.mockReturnValue({
      data: {
        books: [
          {
            id: "1",
            title: "Designing Data-Intensive Applications",
            author: "Martin Kleppmann",
            publishedDate: "2017-03-16",
          },
        ],
      },
      loading: false,
      error: undefined,
      refetch: jest.fn(),
    });

    render(<BooksGraphQL />);
    expect(screen.getByText(/designing data-intensive applications/i)).toBeInTheDocument();
    expect(screen.getByText(/martin kleppmann/i)).toBeInTheDocument();
  });
});