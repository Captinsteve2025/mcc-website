// A blank document. Only the Advisor's consent button can start the widget.
// No customer data, analytics, forms or scripts are included in this response.
export function GET(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
  };
  if (request.headers.get("sec-fetch-dest") !== "iframe" || request.headers.get("sec-fetch-site") !== "same-origin") {
    return new Response(null, { status: 404, headers });
  }
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Live chat with MCC</title>
    <style>
      html, body, #broker, .hs-conversations-inline {
        margin: 0;
        width: 100%;
        height: 100%;
      }
      /* Fill this dedicated document, including when the SDK inserts a wrapper.
         The host panel controls the dimensions on both phones and desktops. */
      #broker iframe, .hs-conversations-inline iframe, #hubspot-conversations-iframe {
        display: block;
        box-sizing: border-box;
        border: 0;
        width: 100vw !important;
        height: 100vh !important;
        max-width: none !important;
        max-height: none !important;
      }
    </style>
    </head><body><div id="broker"></div></body></html>`, {
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
  });
}
