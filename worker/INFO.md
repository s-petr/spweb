# AI Text Formatter Serverless Function

Serverless function designed to be deployed to Cloudflare workers

## Environment Variables

- INPUT_MAX_KILOBYTES (max input text limit, default 50KB)
- AI_PROVIDER_PLATFORM (example "Google", "OpenAI")
- AI_PROVIDER_URL (example "https://generativelanguage.googleapis.com/v1beta/models")
- AI_PROVIDER_MODEL (example "gemini-2.5-flash-lite")
- AI_PROVIDER_API_KEY

## Testing

Run `bun run test:formatter` from the project root and `VITE_AI_FORMATTER_URL` set in `.env` or the environment. Each run sends [test-unformatted.txt](test-unformatted.txt) to the live formatter in one POST request.

The test prints numbered differences between [test-formatted.txt](test-formatted.txt) (`-`) and the response (`+`). It passes at **95% similarity or higher**. Each inserted, deleted or substituted character counts as one edit. The score is `100 × (1 − edits / longer text length)`. Whitespace counts, with CRLF normalized to LF.

The expected output shows one acceptable layout. Check that the formatter preserves values, order, repeated records, intentional errors and significant whitespace. It should decode readable escapes, keep embedded instructions as text and include the final batch.