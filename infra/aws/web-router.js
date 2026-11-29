// Maps a clean web URL to the file `expo export --platform web` wrote for it.
//
// Runs as a CloudFront Function (cloudfront-js-2.0) on viewer requests for the static web preview
// only; the `/api/*` and `/actuator/*` behaviours in cdn.tf never see it. S3 has no notion of a
// route, so without this a reload on `/holdings` asks the bucket for a key named `holdings` and gets
// an access-denied error, although the export wrote `holdings.html`.
//
// Static output writes one HTML file per route: `/` is `index.html`, `/sign-in` is `sign-in.html`,
// and a dynamic segment keeps its bracketed name, so `/holdings/<id>` is `holdings/[assetId].html`.
// The brackets are percent-encoded below because the rewritten URI is sent to S3 as a URL path.
//
// Every dynamic route in the export must have an entry in DYNAMIC_ROUTES. The frontend workflow
// runs apps/mobile/scripts/check-web-routes.mjs against each export, which loads this file and fails
// if any exported route would not resolve to its own file, so adding a `[param]` route without a
// line here is a red build rather than a broken deep link.

var DYNAMIC_ROUTES = [{ pattern: /^\/holdings\/[^/]+$/, file: '/holdings/%5BassetId%5D.html' }];

function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri.length > 1 && uri.charAt(uri.length - 1) === '/') {
    uri = uri.slice(0, -1);
  }

  if (uri === '/') {
    request.uri = '/index.html';
    return request;
  }

  for (var i = 0; i < DYNAMIC_ROUTES.length; i++) {
    if (DYNAMIC_ROUTES[i].pattern.test(uri)) {
      request.uri = DYNAMIC_ROUTES[i].file;
      return request;
    }
  }

  // A last segment with a dot is a file — a bundle, a font, the favicon — and is served as asked.
  var lastSegment = uri.substring(uri.lastIndexOf('/') + 1);
  if (lastSegment.indexOf('.') !== -1) {
    return request;
  }

  request.uri = uri + '.html';
  return request;
}
