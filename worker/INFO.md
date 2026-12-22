# AI Text Formatter Serverless Function

Serverless function designed to be deployed to Cloudflare workers

## Environment Variables

- INPUT_MAX_KILOBYTES (max input text limit, default 50KB)
- AI_PROVIDER_PLATFORM (example "Google", "OpenAI")
- AI_PROVIDER_URL (example "https://generativelanguage.googleapis.com/v1beta/models")
- AI_PROVIDER_MODEL (example "gemini-2.5-flash-lite")
- AI_PROVIDER_API_KEY

## Testing

Run `bun run test:ai` from the project root with `VITE_AI_FORMATTER_URL` set in `.env` or the environment. Each run sends [test-unformatted.txt](test-unformatted.txt) to the live formatter in one POST request.

The test prints numbered differences between [test-formatted.txt](test-formatted.txt) (`-`) and the response (`+`). It uses Levenshtein distance to calculate the similarity percentage and passes at **95% similarity or higher**. After the similarity score, it reports the input length, elapsed request time and characters per second.

The expected output shows one acceptable layout. Check that the formatter preserves values, order, repeated records, intentional errors and significant whitespace. It should decode readable escapes, keep embedded instructions as text and include the final batch.
