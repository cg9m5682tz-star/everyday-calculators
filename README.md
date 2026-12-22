# Smart Finance Lab

Smart Finance Lab is a private, offline-friendly set of everyday calculators and financial planning tools. It runs as a single static web page and requires no account or backend.

## Features

- Basic arithmetic, unit conversion, tips and bill splitting, percentages, and date calculations
- Loan payment and extra-payment estimates
- European option pricing and Greeks
- NPV/IRR cash-flow valuation
- Compound-growth projections
- Manual portfolio tracking with browser-local storage
- A rules-based Finance Assistant that explains formulas and navigates between tools
- Installable PWA with offline caching

The assistant is not a generative AI model and does not send questions to a server. It is for education only and does not provide personalized financial, tax, legal, or investment advice.

## Run locally

Serve the repository root with any static server:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Test

The test suite uses Node.js's built-in test runner and has no dependencies:

```sh
npm test
```

## Deploy

The `Deploy Pages` GitHub Actions workflow publishes the repository root to GitHub Pages whenever `main` changes. The workflow also supports manual runs.

## Contributing

Issues and pull requests are welcome. Keep changes dependency-free where possible, add tests for behavior changes, and preserve the private/offline design.

## License

MIT. See [LICENSE](LICENSE).
