'use strict';

/**
 * Request path -> URL, null if it cannot be parsed. The path is appended literally:
 * `new URL('//', base)` would read it as a host name and throw.
 */
function requestUrlOf(req) {
	try {
		return new URL(`http://localhost${req.url}`);
	} catch {
		return null;
	}
}

module.exports = { requestUrlOf };
