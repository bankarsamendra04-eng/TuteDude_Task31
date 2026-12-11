# Cedar Street Books – Simple Node.js Web Server

A multi-page web server built using Node.js and its built-in `http` module. It handles page routes, serves static CSS, JavaScript, and SVG image assets, and returns a custom `404` page for invalid URLs.

## Project Objectives

- Create an HTTP server using Node.js's built-in `http` module without external frameworks.
- Route requests to separate HTML pages (`/home`, `/about`, `/contact`).
- Serve static assets (CSS, client-side JavaScript, and images) with appropriate `Content-Type` headers.
- Handle invalid routes with HTTP `404` and a custom `404.html` page.
- Use asynchronous file operations (`fs.promises.readFile`) and modular helper functions.

## Implemented Features

- **Built-in HTTP Server**: Listens on `http://localhost:3000` and logs startup details and incoming requests to the terminal.
- **Page Routing**: Serves `home.html`, `about.html`, and `contact.html` with HTTP `200`. Also maps `/` to `home.html`.
- **Static Asset Serving**: Serves files under `/public/` with MIME type detection and directory-traversal protection.
- **Custom 404 Error Page**: Returns HTTP `404` and renders `pages/404.html` with a link back to `/home` for unknown routes.
- **Error Handling**: Uses `try/catch` around asynchronous file reads and guards with `res.headersSent` to avoid sending duplicate responses.
- **Responsive Multi-Page UI**: Consistent layout across all pages with active link highlighting, mobile navigation toggle, and client-side contact form validation.

## Technologies & Built-in Modules Used

- **Node.js** (`v24.21.0`)
- Built-in modules:
  - `http` — creating and running the HTTP server
  - `fs/promises` — reading HTML and static asset files asynchronously
  - `path` — resolving cross-platform file paths safely
- **HTML5**, **CSS3**, and **Vanilla JavaScript** for the frontend pages

## Folder Structure

```text
Task 31/
├── server.js
├── package.json
├── README.md
├── pages/
│   ├── home.html
│   ├── about.html
│   ├── contact.html
│   └── 404.html
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── images/
│       ├── logo.svg
│       └── shelf-illustration.svg
└── screenshots/
    ├── home.png
    ├── about.png
    ├── contact.png
    ├── 404.png
    └── mobile-menu.png
```

## Prerequisites

- [Node.js](https://nodejs.org/) installed (tested with `v24.21.0` and `npm 11.19.0`).
- No external npm dependencies are required.

## Setup and Execution

1. Open a terminal in the project root directory.
2. Start the server using either of the following commands:

```bash
node server.js
```

or

```bash
npm start
```

3. You should see the following output in the terminal:

```text
Server is running at http://localhost:3000
Available routes: /home, /about, /contact
```

## Available Routes

| Route | Description | HTTP Status |
|---|---|---|
| `http://localhost:3000/home` | Serves the Home page (`pages/home.html`) | `200` |
| `http://localhost:3000/` | Also serves the Home page (`pages/home.html`) | `200` |
| `http://localhost:3000/about` | Serves the About page (`pages/about.html`) | `200` |
| `http://localhost:3000/contact` | Serves the Contact page (`pages/contact.html`) | `200` |
| `http://localhost:3000/public/*` | Serves CSS, JS, and SVG image assets | `200` |

## Testing Invalid Routes

To verify custom `404` handling, open any non-existent URL in your browser, such as:

```text
http://localhost:3000/unknown-route
```

The server responds with HTTP status `404` and displays `pages/404.html`, which includes a **Return to Home** link to `/home`.

## How the Request–Response Process Works

1. The browser sends an HTTP `GET` request (for example, `GET /about`) to `localhost:3000`.
2. `http.createServer` passes the `req` and `res` objects to `handleRequest(req, res)`.
3. `normalizePath` strips query parameters and trailing slashes from `req.url`.
4. If the path starts with `/public/`, `serveStaticFile` resolves the file inside `public/`, checks that it does not escape the directory, sets the matching `Content-Type` header, and sends the file.
5. Otherwise, `handleRequest` looks up the path in `PAGE_ROUTES`. If found, `sendHtmlPage` reads the HTML file asynchronously with `fs.promises.readFile` and writes a `200` response.
6. If the route is not found, `sendHtmlPage` serves `pages/404.html` with a `404` status code.

## Troubleshooting

- **`Port 3000 is already in use` (`EADDRINUSE`)**: Another process is listening on port `3000`. Stop the other process or close any previous terminal running `server.js`, then start the server again.
- **Styles or images not loading**: Confirm that you are accessing pages through `http://localhost:3000/home` rather than opening the `.html` files directly from the file explorer (`file://`).
- **`node` command not found**: Verify Node.js is installed and added to your system `PATH` by running `node -v`.
