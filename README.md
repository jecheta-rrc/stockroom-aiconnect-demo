# Stockroom — AI Connect demonstration

Independent, fictional inventory assistant. No Echemont material, credentials, private data or paid API keys.

## Run locally
Requires Node.js 24+ or Python 3. From this folder:
- `node --test catalog.test.mjs` to test the two read-only tools.
- `python3 -m http.server 8080 --bind 127.0.0.1` then open http://localhost:8080.

The page loads the published @tensorpass/aiconnect-elements@0.1.27 script from jsDelivr and sets the documented custom element's `tools` property before the SDK defines the element. The browser tool source is not an MCP server; it uses the SDK's supported local tool interface.

The catalog and tool inspector work without an account or internet. Live AI responses require a working SDK load and a supported connected AI account. This demo does not contain a registered site key, so free answers and TensorPass web sign-in are not enabled. Obtain a public site key for your own deployment domain if needed; never put provider credentials in source.

## Design
- Search arguments are validated; exact money is stored in integer CAD cents.
- The only tools are read-only. Unknown names and invalid input throw rather than invent results.
- The model is instructed to call tools before quoting stock or prices. The inspector executes the same deterministic functions independently of the model.
- Browser data is fictional and public by design. A real business would move inventory access to an authenticated MCP server with access checks.
- No live provider response has been verified in this coding environment.

## AI assistance
GPT-6.2: designed and implemented the demo, its tests, and documentation.
